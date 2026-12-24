package com.vitalityinc.app;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/**
 * Pont « VitalityNative » : coffre chiffré dans la mémoire privée de l'application, copies chiffrées dans
 * Documents/VITALITY INC, partage, PDF, empreinte et rappels. Une réponse « ERR:… » signale un échec.
 */
public class NativeBridge {
    static final String FOLDER = "VITALITY INC";
    static final String AUTHORITY = "com.vitalityinc.app.files";
    private static final String DATA_NAME = "done.vitality";
    private final MainActivity act;
    private final Fingerprint finger;

    NativeBridge(MainActivity act, WebView web) { this.act = act; this.finger = new Fingerprint(act, web); }

    @JavascriptInterface public String fingerState() { return finger.state(); }
    @JavascriptInterface public void fingerEnable(String who, String secret, String title, String text, String cancel) { finger.enable(who, secret, title, text, cancel); }
    @JavascriptInterface public void fingerUnlock(String title, String text, String cancel) { finger.unlock(title, text, cancel); }
    @JavascriptInterface public void fingerClear() { finger.clear(); }

    /** Mises à jour signées de la page (voir Updater). */
    @JavascriptInterface public String updateState() { return act.updater.state(); }
    @JavascriptInterface public String updateCheck(String v, int coque, String sig, String gz) { return act.updater.check(v, coque, sig, gz); }
    @JavascriptInterface public String updateInstall(String v, int coque, String sig, String gz) { return act.updater.install(v, coque, sig, gz); }
    @JavascriptInterface public String updateCurrent() { return act.updater.current(); }
    @JavascriptInterface public void updateOk() { act.updater.ok(); }
    @JavascriptInterface public void updateRestart() { act.runOnUiThread(() -> act.loadPage()); }

    @JavascriptInterface public String dataFolder() { return "Documents/" + FOLDER; }

    /** Écrit d'abord un fichier provisoire : une coupure ne peut pas abîmer les données déjà là. */
    @JavascriptInterface public synchronized String saveData(String text) {
        try {
            File f = new File(act.getFilesDir(), DATA_NAME);
            File tmp = new File(act.getFilesDir(), DATA_NAME + ".tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(text.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); }
            if (!tmp.renameTo(f)) throw new Exception("rename");
            return "ok";
        } catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    /** Une erreur de lecture ne doit jamais ressembler à un coffre vide. */
    @JavascriptInterface public synchronized String loadData() {
        try {
            File f = new File(act.getFilesDir(), DATA_NAME);
            return f.exists() ? new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8) : "";
        } catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    @JavascriptInterface public String saveBackup(String name, String text) {
        try { return writeDocuments("sovgad", clean(name), text.getBytes(StandardCharsets.UTF_8), "application/octet-stream"); }
        catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    /** Partage (WhatsApp, Google Drive, e-mail…) ; une copie reste dans Documents. */
    @JavascriptInterface public String shareFile(String name, String base64, String mime) {
        try {
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
            String path = writeDocuments("voye", clean(name), bytes, "application/octet-stream");
            Uri uri = cacheUri(clean(name), bytes);
            start(Intent.createChooser(send(uri, mime), clean(name)));
            return path;
        } catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    /** PDF fait par la page : enregistré dans Documents, puis « ouvrir » ou « envoyer » au choix. */
    @JavascriptInterface public String savePdf(String name, String base64) {
        try {
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
            String path = writeDocuments("dokiman", clean(name), bytes, "application/pdf");
            Uri uri = cacheUri(clean(name), bytes);
            Intent v = new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/pdf").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent ch = Intent.createChooser(send(uri, "application/pdf"), clean(name));
            ch.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{v});
            start(ch);
            return path;
        } catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    @JavascriptInterface public void openUrl(String url) {
        if (url != null && url.startsWith("https://")) start(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
    }

    @JavascriptInterface public int scheduleAlarms(String json) {
        act.getSharedPreferences(AlarmReceiver.PREFS, Context.MODE_PRIVATE).edit().putString("list", json).apply();
        return AlarmReceiver.scheduleAll(act, json);
    }

    private static String clean(String name) { return name.replaceAll("[^A-Za-z0-9._-]", "_"); }

    private void start(Intent i) { act.runOnUiThread(() -> { try { act.startActivity(i); } catch (Exception e) { /* aucune application pour ce fichier */ } }); }

    private static Intent send(Uri uri, String mime) {
        Intent s = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        s.setClipData(ClipData.newRawUri("", uri));
        return s;
    }

    private Uri cacheUri(String name, byte[] bytes) throws Exception {
        File dir = new File(act.getCacheDir(), "partage");
        dir.mkdirs();
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
        File f = new File(dir, name);
        Files.write(f.toPath(), bytes);
        return FileProvider.getUriForFile(act, AUTHORITY, f);
    }

    /** Android 10+ : MediaStore ; avant : accès direct au dossier Documents. */
    private String writeDocuments(String sub, String name, byte[] bytes, String mime) throws Exception {
        String rel = Environment.DIRECTORY_DOCUMENTS + "/" + FOLDER + "/" + sub;
        if (Build.VERSION.SDK_INT >= 29) {
            ContentResolver cr = act.getContentResolver();
            Uri col = MediaStore.Files.getContentUri("external");
            Uri target = null;
            try (Cursor c = cr.query(col, new String[]{MediaStore.MediaColumns._ID},
                    MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + "=?",
                    new String[]{rel + "/", name}, null)) {
                if (c != null && c.moveToFirst()) target = Uri.withAppendedPath(col, String.valueOf(c.getLong(0)));
            }
            if (target == null) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, rel);
                target = cr.insert(col, v);
            }
            if (target == null) throw new Exception("Dosye Documents la pa disponib");
            try (OutputStream o = cr.openOutputStream(target, "wt")) { o.write(bytes); }
            return rel + "/" + name;
        }
        File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS), FOLDER + "/" + sub);
        if (!dir.exists() && !dir.mkdirs()) throw new Exception("Dosye Documents la pa disponib");
        Files.write(new File(dir, name).toPath(), bytes);
        return rel + "/" + name;
    }
}
