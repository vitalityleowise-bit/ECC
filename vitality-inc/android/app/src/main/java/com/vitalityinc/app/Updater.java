package com.vitalityinc.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Base64;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

/**
 * Mise à jour de la page de l'application sans réinstaller l'APK.
 * La nouvelle page est acceptée seulement si elle porte la signature de la clé privée de l'éditeur
 * (ECDSA P-256) ; la signature est vérifiée à l'arrivée ET à chaque démarrage.
 * Si la nouvelle page ne démarre pas trois fois de suite, l'application revient à la page de l'APK.
 */
final class Updater {
    /** Numéro de la coquille native : une page qui demande une coquille plus récente est refusée. */
    static final int SHELL = 1;
    private static final int MAX = 30 * 1024 * 1024;
    private static final String PUBLIC_KEY = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEMhNkwphbUHYruhnf1rTEo8cTXb1Nu7ixYIShJJ5S7CGa1+ikYH/SKl8QgJPWrtgvCje34lTAVwSSzjG/e+y0Vg==";

    private final Context ctx;
    private byte[] page;          // page de la mise à jour en service, ou null (page de l'APK)
    private JSONObject head;      // {v, coque, sig} de cette page

    Updater(Context ctx) { this.ctx = ctx.getApplicationContext(); }

    private SharedPreferences prefs() { return ctx.getSharedPreferences("maj", Context.MODE_PRIVATE); }
    private File file() { return new File(ctx.getFilesDir(), "maj-page.bin"); }
    synchronized byte[] page() { return page; }

    static int compare(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int p = i < x.length ? Integer.parseInt(x[i]) : 0, q = i < y.length ? Integer.parseInt(y[i]) : 0;
            if (p != q) return p < q ? -1 : 1;
        }
        return 0;
    }

    private static boolean signed(String v, int coque, byte[] html, String sig) throws Exception {
        StringBuilder hex = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(html)) hex.append(String.format("%02x", b));
        PublicKey k = KeyFactory.getInstance("EC").generatePublic(new X509EncodedKeySpec(Base64.decode(PUBLIC_KEY, Base64.DEFAULT)));
        Signature s = Signature.getInstance("SHA256withECDSA");
        s.initVerify(k);
        s.update(("VITALITY-INC-MAJ|" + v + "|" + coque + "|" + hex).getBytes(StandardCharsets.UTF_8));
        return s.verify(Base64.decode(sig, Base64.DEFAULT));
    }

    private static byte[] readAll(InputStream in) throws Exception {
        try (InputStream i = in; ByteArrayOutputStream o = new ByteArrayOutputStream()) {
            byte[] buf = new byte[32768]; int n;
            while ((n = i.read(buf)) > 0) { o.write(buf, 0, n); if (o.size() > MAX) throw new Exception("taille"); }
            return o.toByteArray();
        }
    }

    /** Choisit la page à ouvrir : à appeler avant chaque chargement. */
    synchronized void pick() {
        page = null; head = null;
        File f = file(); if (!f.exists()) return;
        try {
            byte[] all = readAll(new FileInputStream(f));
            int cut = 0; while (cut < all.length && all[cut] != '\n') cut++;
            JSONObject h = new JSONObject(new String(all, 0, cut, StandardCharsets.UTF_8));
            byte[] html = java.util.Arrays.copyOfRange(all, cut + 1, all.length); String v = h.getString("v");
            if (compare(v, BuildConfig.VERSION_NAME) <= 0 || h.getInt("coque") > SHELL || !signed(v, h.getInt("coque"), html, h.getString("sig"))) { f.delete(); return; }
            int tries = prefs().getInt("essais", 0);
            if (tries >= 3) { f.delete(); prefs().edit().putString("refus", v).putInt("essais", 0).commit(); return; }
            prefs().edit().putInt("essais", tries + 1).commit();
            page = html; head = h;
        } catch (Exception e) { f.delete(); page = null; head = null; }
    }

    /** La page a démarré correctement. */
    void ok() { prefs().edit().putInt("essais", 0).apply(); }

    /** Vérifie un paquet ; renvoie la page, ou lève une erreur claire. */
    private byte[] open(String v, int coque, String sig, String gz) throws Exception {
        if (!v.matches("\\d{1,4}(\\.\\d{1,4}){1,3}")) throw new Exception("version");
        if (coque > SHELL) throw new Exception("coque");
        byte[] html = readAll(new GZIPInputStream(new ByteArrayInputStream(Base64.decode(gz, Base64.DEFAULT))));
        if (!signed(v, coque, html, sig)) throw new Exception("signature");
        return html;
    }
    String check(String v, int coque, String sig, String gz) {
        try { open(v, coque, sig, gz); return "ok"; } catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    /** Enregistre une nouvelle page ; elle servira au prochain chargement. */
    synchronized String install(String v, int coque, String sig, String gz) {
        try {
            byte[] html = open(v, coque, sig, gz);
            if (compare(v, BuildConfig.VERSION_NAME) <= 0 || (head != null && compare(v, head.getString("v")) <= 0)) return "ERR:ancienne";
            if (v.equals(prefs().getString("refus", ""))) return "ERR:refus";
            File tmp = new File(ctx.getFilesDir(), "maj-page.tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) {
                o.write((new JSONObject().put("v", v).put("coque", coque).put("sig", sig).toString() + "\n").getBytes(StandardCharsets.UTF_8));
                o.write(html); o.getFD().sync();
            }
            if (!tmp.renameTo(file())) return "ERR:disque";
            prefs().edit().putInt("essais", 0).commit();
            return "ok";
        } catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    /** Version déjà enregistrée sur ce téléphone, en service ou prête pour le prochain démarrage. */
    synchronized String state() {
        JSONObject o = new JSONObject();
        try {
            String ready = "";
            File f = file();
            if (f.exists()) try (InputStream in = new FileInputStream(f)) {
                ByteArrayOutputStream b = new ByteArrayOutputStream(); int c;
                while ((c = in.read()) >= 0 && c != '\n' && b.size() < 4000) b.write(c);
                ready = new JSONObject(new String(b.toByteArray(), StandardCharsets.UTF_8)).getString("v");
            }
            o.put("coque", SHELL).put("apk", BuildConfig.VERSION_NAME).put("prete", ready).put("refus", prefs().getString("refus", ""));
        } catch (Exception e) { /* */ }
        return o.toString();
    }

    /** Paquet de la mise à jour en service : le propriétaire l'envoie à ses autres appareils après l'avoir essayée. */
    synchronized String current() {
        try {
            if (page == null) return "";
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            try (GZIPOutputStream g = new GZIPOutputStream(o)) { g.write(page); }
            return new JSONObject(head.toString()).put("data", Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP)).toString();
        } catch (Exception e) { return ""; }
    }
}
