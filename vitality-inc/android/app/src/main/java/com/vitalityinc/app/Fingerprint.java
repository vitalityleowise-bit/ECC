package com.vitalityinc.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyPermanentlyInvalidatedException;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.webkit.WebView;

import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;

import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.UnrecoverableKeyException;

import javax.crypto.AEADBadTagException;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Connexion avec l'empreinte du doigt.
 * Le secret (la clé des données, en base64) est chiffré par une clé AES-256/GCM qui reste dans Android Keystore. Cette clé ne sert
 * que si le capteur a reconnu le doigt (BiometricPrompt + CryptoObject) : ce n'est pas une simple réponse
 * « oui / non » que l'application pourrait croire. Le téléphone ne garde que le texte chiffré.
 * Un doigt ajouté au téléphone détruit la clé : le mot de passe est alors redemandé.
 */
final class Fingerprint {
    private static final String STORE = "AndroidKeyStore";
    private static final String KEY = "vitality-anprent";
    private static final String KEY_CHECK = "vitality-anprent-kontwol";
    static final String PREFS = "anprent";
    private static final int STRONG = BiometricManager.Authenticators.BIOMETRIC_STRONG;

    private final MainActivity act;
    private final WebView web;
    private BiometricPrompt prompt;
    private boolean busy = false;

    Fingerprint(MainActivity act, WebView web) { this.act = act; this.web = web; }

    private SharedPreferences prefs() { return act.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    /** « ok » : utilisable ; « vide » : lecteur présent mais aucun doigt enregistré ; « non » : pas de lecteur. */
    private String reader() {
        if (!act.getPackageManager().hasSystemFeature(PackageManager.FEATURE_FINGERPRINT)) return "non";
        int r = BiometricManager.from(act).canAuthenticate(STRONG);
        if (r == BiometricManager.BIOMETRIC_SUCCESS) return "ok";
        return r == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED ? "vide" : "non";
    }

    /** { "lecteur": "ok|vide|non", "compte": "member:M001" ou "" } */
    String state() {
        JSONObject o = new JSONObject();
        try { o.put("lecteur", reader()); o.put("compte", prefs().getString("who", "")); } catch (Exception e) { /* */ }
        return o.toString();
    }

    /** Le mot de passe actuel est-il celui qui a été chiffré ? (code changé → l'empreinte est retirée) */
    boolean matches(String who, String secret) {
        SharedPreferences p = prefs();
        if (!who.equals(p.getString("who", ""))) return false;
        try {
            byte[] saved = Base64.decode(p.getString("mac", ""), Base64.NO_WRAP);
            return MessageDigest.isEqual(saved, mac(who, secret));
        } catch (Exception e) { return false; }
    }

    void clear() {
        prefs().edit().clear().commit();
        for (String k : new String[]{KEY, KEY_CHECK}) {
            try { KeyStore ks = KeyStore.getInstance(STORE); ks.load(null); ks.deleteEntry(k); } catch (Exception e) { /* */ }
        }
    }

    /** Activation : le doigt débloque une clé neuve, qui chiffre le mot de passe. */
    void enable(String who, String secret, String title, String text, String cancel) {
        act.runOnUiThread(() -> {
            if (busy) return;
            if (!"ok".equals(reader())) { answer("enable", "absent", null); return; }
            try {
                clear();
                KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, STORE);
                KeyGenParameterSpec.Builder b = new KeyGenParameterSpec.Builder(KEY, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                        .setKeySize(256)
                        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                        .setUserAuthenticationRequired(true)
                        .setInvalidatedByBiometricEnrollment(true);
                // Une authentification par usage de la clé, avec une biométrie forte seulement
                if (Build.VERSION.SDK_INT >= 30) b.setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG);
                g.init(b.build());
                SecretKey k = g.generateKey();
                Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                c.init(Cipher.ENCRYPT_MODE, k);
                ask("enable", c, title, text, cancel, cipher -> {
                    cipher.updateAAD(who.getBytes(StandardCharsets.UTF_8));
                    byte[] out = cipher.doFinal(secret.getBytes(StandardCharsets.UTF_8));
                    boolean ok = prefs().edit().putString("who", who)
                            .putString("iv", Base64.encodeToString(cipher.getIV(), Base64.NO_WRAP))
                            .putString("data", Base64.encodeToString(out, Base64.NO_WRAP))
                            .putString("mac", Base64.encodeToString(mac(who, secret), Base64.NO_WRAP)).commit();
                    if (!ok) throw new Exception("prefs");
                    answer("enable", "ok", null);
                });
            } catch (Exception e) { clear(); answer("enable", "erreur", null); }
        });
    }

    /** Connexion : le doigt débloque la clé, qui déchiffre le mot de passe. */
    void unlock(String title, String text, String cancel) {
        act.runOnUiThread(() -> {
            if (busy) return;
            SharedPreferences p = prefs();
            String who = p.getString("who", "");
            if (who.isEmpty()) { answer("unlock", "retire", null); return; }
            if (!"ok".equals(reader())) { if ("vide".equals(reader())) clear(); answer("unlock", "absent", null); return; }
            try {
                KeyStore ks = KeyStore.getInstance(STORE);
                ks.load(null);
                SecretKey k = (SecretKey) ks.getKey(KEY, null);
                if (k == null) { clear(); answer("unlock", "retire", null); return; }
                Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                c.init(Cipher.DECRYPT_MODE, k, new GCMParameterSpec(128, Base64.decode(p.getString("iv", ""), Base64.NO_WRAP)));
                byte[] data = Base64.decode(p.getString("data", ""), Base64.NO_WRAP);
                ask("unlock", c, title, text, cancel, cipher -> {
                    cipher.updateAAD(who.getBytes(StandardCharsets.UTF_8));
                    answer("unlock", "ok", new JSONObject().put("compte", who)
                            .put("mo", new String(cipher.doFinal(data), StandardCharsets.UTF_8)));
                });
            } catch (KeyPermanentlyInvalidatedException | UnrecoverableKeyException e) {
                // Un doigt a été ajouté (ou tous ont été retirés) : la clé est morte, le mot de passe est redemandé
                clear(); answer("unlock", "change", null);
            } catch (Exception e) { clear(); answer("unlock", "retire", null); }
        });
    }

    private interface Use { void run(Cipher c) throws Exception; }

    private void ask(String step, Cipher c, String title, String text, String cancel, Use use) {
        busy = true;
        prompt = new BiometricPrompt(act, ContextCompat.getMainExecutor(act), new BiometricPrompt.AuthenticationCallback() {
            @Override public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult r) {
                busy = false;
                BiometricPrompt.CryptoObject o = r.getCryptoObject();
                // Sans clé débloquée par le doigt, il n'y a pas de connexion
                if (o == null || o.getCipher() == null) { if (step.equals("enable")) clear(); answer(step, "erreur", null); return; }
                try { use.run(o.getCipher()); }
                catch (AEADBadTagException e) { clear(); answer(step, "retire", null); }
                catch (Exception e) {
                    boolean dead = false;
                    for (Throwable x = e; x != null; x = x.getCause()) if (x instanceof KeyPermanentlyInvalidatedException) dead = true;
                    if (dead || step.equals("enable")) clear();
                    answer(step, dead ? "change" : "erreur", null);
                }
            }
            @Override public void onAuthenticationError(int code, @NonNull CharSequence msg) {
                busy = false;
                if (step.equals("enable")) clear();
                boolean stop = code == BiometricPrompt.ERROR_LOCKOUT || code == BiometricPrompt.ERROR_LOCKOUT_PERMANENT;
                boolean no = code == BiometricPrompt.ERROR_NEGATIVE_BUTTON || code == BiometricPrompt.ERROR_USER_CANCELED
                        || code == BiometricPrompt.ERROR_CANCELED || code == BiometricPrompt.ERROR_TIMEOUT;
                answer(step, stop ? "bloque" : no ? "annule" : "erreur", null);
            }
        });
        prompt.authenticate(new BiometricPrompt.PromptInfo.Builder()
                .setTitle(title).setSubtitle(text).setNegativeButtonText(cancel)
                .setAllowedAuthenticators(STRONG).setConfirmationRequired(false).build(), new BiometricPrompt.CryptoObject(c));
    }

    /** Empreinte numérique du mot de passe, faite par une clé du Keystore : inutilisable hors de ce téléphone. */
    private byte[] mac(String who, String secret) throws Exception {
        KeyStore ks = KeyStore.getInstance(STORE);
        ks.load(null);
        SecretKey k = (SecretKey) ks.getKey(KEY_CHECK, null);
        if (k == null) {
            KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256, STORE);
            g.init(new KeyGenParameterSpec.Builder(KEY_CHECK, KeyProperties.PURPOSE_SIGN).build());
            k = g.generateKey();
        }
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(k);
        return m.doFinal((who + "\n" + secret).getBytes(StandardCharsets.UTF_8));
    }

    private void answer(String step, String result, JSONObject more) {
        try {
            JSONObject o = more == null ? new JSONObject() : more;
            o.put("etap", step).put("rezilta", result);
            String js = "window.onVitalityAnprent&&window.onVitalityAnprent(" + o + ")";
            act.runOnUiThread(() -> web.evaluateJavascript(js, null));
        } catch (Exception e) { /* */ }
    }
}
