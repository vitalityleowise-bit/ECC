package ht.uniemuso.app;

import android.app.NotificationManager;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Calendar;
import java.util.List;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** Toutes les 15 minutes environ (Android choisit le moment), avec Internet : cherche les nouvelles et les affiche. */
public class WatchJob extends JobService {
    private static final int JOB = 77;
    private static final String TAG = "nouvel";
    private static final String KEY = "uniemuso-nouvel";
    private static final Object LOCK = new Object();
    private volatile boolean stopped;

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("nouvel", Context.MODE_PRIVATE); }

    /** La page donne ce qu'il faut regarder ; « rt » (jeton de connexion) est gardé chiffré. */
    static boolean set(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json); String rt = o.getString("rt"); o.remove("rt"); JSONArray known = o.getJSONArray("vu"); o.remove("vu");
            synchronized (LOCK) {
                // Même compte : ce qui a déjà été annoncé, application fermée, reste connu
                if (new JSONObject(prefs(c).getString("conf", "{}")).optString("ki").equals(o.optString("ki"))) {
                    JSONArray old = new JSONArray(prefs(c).getString("vu", "[]")); java.util.LinkedHashSet<String> all = new java.util.LinkedHashSet<>();
                    for (int i = 0; i < old.length(); i++) all.add(old.optString(i));
                    for (int i = 0; i < known.length(); i++) { all.remove(known.optString(i)); all.add(known.optString(i)); }
                    known = new JSONArray(all);
                }
                prefs(c).edit().putString("conf", o.toString()).putString("vu", known.toString()).putString("rt", crypt(rt, true)).putInt("refi", 0).commit();
            }
            JobScheduler js = c.getSystemService(JobScheduler.class); boolean there = false;
            for (JobInfo i : js.getAllPendingJobs()) if (i.getId() == JOB) there = true;
            return there || js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, WatchJob.class))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(15 * 60 * 1000L).setPersisted(true).build()) == JobScheduler.RESULT_SUCCESS;
        } catch (Exception e) { Log.w("UNIE-MUSO", "nouvelles", e); return false; }
    }

    static void clear(Context c) {
        synchronized (LOCK) { prefs(c).edit().clear().commit(); }
        c.getSystemService(JobScheduler.class).cancel(JOB); hide(c);
    }

    /** Application ouverte : les notifications affichées sont lues dans l'application. */
    static void hide(Context c) {
        try {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            for (android.service.notification.StatusBarNotification n : nm.getActiveNotifications()) if (TAG.equals(n.getTag())) nm.cancel(TAG, n.getId());
        } catch (Exception e) { /* */ }
    }

    static String state(Context c) {
        JSONObject o = new JSONObject(); SharedPreferences p = prefs(c);
        try {
            NotificationManager nm = c.getSystemService(NotificationManager.class); boolean ok = Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled();
            if (ok && Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(MainActivity.CHANNEL) != null) ok = nm.getNotificationChannel(MainActivity.CHANNEL).getImportance() != NotificationManager.IMPORTANCE_NONE;
            android.os.PowerManager pm = c.getSystemService(android.os.PowerManager.class);
            o.put("aktif", p.contains("conf")).put("pemisyon", ok).put("dat", p.getLong("dat", 0)).put("batri", pm.isIgnoringBatteryOptimizations(c.getPackageName()));
        } catch (Exception e) { /* */ }
        return o.toString();
    }

    /** Une vérification complète ; renvoie le nombre de notifications affichées, ou -1. */
    static int check(Context c, boolean quietHours) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(c); if (!p.contains("conf")) return -1;
            try {
                JSONObject conf = new JSONObject(p.getString("conf", "{}"));
                if (quietHours && Watch.quiet(conf, Calendar.getInstance().get(Calendar.HOUR_OF_DAY))) return 0;
                Watch w = new Watch(conf, crypt(p.getString("rt", ""), false), new JSONArray(p.getString("vu", "[]"))); String before = w.refresh;
                List<Watch.Note> l = w.run();
                SharedPreferences.Editor e = p.edit().putString("vu", w.known().toString()).putLong("dat", System.currentTimeMillis()).putInt("refi", 0);
                if (!w.refresh.equals(before)) e.putString("rt", crypt(w.refresh, true));
                e.commit();
                String who = conf.optString("non", "UNIE-MUSO");
                for (Watch.Note n : l) AlarmReceiver.show(c, TAG, n.key.hashCode(), n.title, n.text, who);
                return l.size();
            } catch (Watch.Refused e) {
                // Mot de passe changé ou accès retiré : après trois refus, plus rien n'est gardé ni demandé
                int n = p.getInt("refi", 0) + 1; if (n >= 3) clear(c); else p.edit().putInt("refi", n).commit();
                return -1;
            } catch (Exception e) { Log.w("UNIE-MUSO", "nouvelles", e); return -1; }
        }
    }

    @Override public boolean onStartJob(JobParameters params) {
        if (MainActivity.visible) return false;
        new Thread(() -> { check(getApplicationContext(), true); if (!stopped) jobFinished(params, false); }).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params) { stopped = true; return false; }

    /** Clé AES-256/GCM d'Android Keystore : le jeton n'est jamais écrit en clair. */
    private static String crypt(String s, boolean enc) throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null); SecretKey k = (SecretKey) ks.getKey(KEY, null);
        if (k == null) {
            KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
            g.init(new KeyGenParameterSpec.Builder(KEY, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setKeySize(256)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
            k = g.generateKey();
        }
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        if (enc) { c.init(Cipher.ENCRYPT_MODE, k); byte[] d = c.doFinal(s.getBytes(StandardCharsets.UTF_8)); return Base64.encodeToString(c.getIV(), Base64.NO_WRAP) + ":" + Base64.encodeToString(d, Base64.NO_WRAP); }
        String[] p = s.split(":"); c.init(Cipher.DECRYPT_MODE, k, new GCMParameterSpec(128, Base64.decode(p[0], Base64.NO_WRAP)));
        return new String(c.doFinal(Base64.decode(p[1], Base64.NO_WRAP)), StandardCharsets.UTF_8);
    }
}
