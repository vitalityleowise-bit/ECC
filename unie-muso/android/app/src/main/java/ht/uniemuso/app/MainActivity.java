package ht.uniemuso.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.media.AudioAttributes;
import android.content.Context;
import android.app.NotificationManager;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Parcelable;
import android.provider.MediaStore;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.fragment.app.FragmentActivity;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/** Fenêtre unique : l'application HTML UNIE-MUSO dans une WebView, avec le pont natif « UnieNative ». */
public class MainActivity extends FragmentActivity {
    static final String CHANNEL = "uniemuso-son-1";
    static final String OLD_CHANNEL = "uniemuso-rappels";
    static final long[] BUZZ = {0, 180, 120, 260};
    private static final int REQ_FILE = 41;
    private static final String PAGE = "https://" + WebViewAssetLoader.DEFAULT_DOMAIN + "/assets/UNIE-MUSO.html";
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private File cameraShot;
    private boolean pageReady = false;
    /** Application à l'écran : pas de notification en double. */
    static volatile boolean visible = false;
    String pendingImport = "";
    Updater updater;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        createChannel(this);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        updater = new Updater(this);
        web.addJavascriptInterface(new NativeBridge(this, web), "UnieNative");
        // L'application est servie sur une adresse https locale (appassets) : la version en ligne
        // (Firebase) exige une vraie origine https, ce que file:// ne fournit pas.
        final WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String url) { pageReady = true; }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                // Mise à jour vérifiée : même adresse que la page de l'APK, donc mêmes données locales
                byte[] page = updater.page();
                if (page != null && PAGE.equals(req.getUrl().toString())) return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(page));
                return assets.shouldInterceptRequest(req.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("https://" + WebViewAssetLoader.DEFAULT_DOMAIN)) return false;
                if (url.startsWith("http")) { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); return true; }
                return false;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                String[] types = params.getAcceptTypes();
                boolean images = types != null && types.length > 0 && types[0].startsWith("image");
                i.setType(images ? "image/*" : "*/*");
                Intent ch = Intent.createChooser(i, images ? "Photo" : "Choisir un fichier");
                cameraShot = null;
                if (images) try {
                    // « Appareil photo » proposé à côté des images : la photo est écrite dans le cache de l'application
                    File dir = new File(getCacheDir(), "partage");
                    dir.mkdirs();
                    File shot = new File(dir, "photo.jpg");
                    shot.delete();
                    Uri out = FileProvider.getUriForFile(MainActivity.this, "ht.uniemuso.app.files", shot);
                    Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    cam.putExtra(MediaStore.EXTRA_OUTPUT, out);
                    cam.setClipData(ClipData.newRawUri("", out));
                    cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    ch.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
                    cameraShot = shot;
                } catch (Exception e) { /* sans appareil photo : choix d'une image seulement */ }
                try { startActivityForResult(ch, REQ_FILE); }
                catch (Exception e) { fileCallback = null; return false; }
                return true;
            }
        });
        handleIntent(getIntent());
        loadPage();
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
        }
        if (Build.VERSION.SDK_INT <= 28 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 8);
        }
    }

    @Override protected void onResume() { super.onResume(); visible = true; WatchJob.hide(this); }
    @Override protected void onPause() { visible = false; super.onPause(); }

    /** Ouvre la dernière page vérifiée (mise à jour, sinon celle de l'APK). */
    void loadPage() { pageReady = false; updater.pick(); web.loadUrl(PAGE); }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
    }

    /** Fichier .unimiso / .json ouvert ou partagé vers l'application → import automatique. */
    private void handleIntent(Intent intent) {
        if (intent == null) return;
        Uri uri = null;
        if (Intent.ACTION_VIEW.equals(intent.getAction())) uri = intent.getData();
        else if (Intent.ACTION_SEND.equals(intent.getAction())) {
            Parcelable p = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (p instanceof Uri) uri = (Uri) p;
            else if (intent.getStringExtra(Intent.EXTRA_TEXT) != null) deliver(intent.getStringExtra(Intent.EXTRA_TEXT));
        }
        if (uri == null) return;
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384]; int n;
            while ((n = in.read(buf)) > 0) { out.write(buf, 0, n); if (out.size() > 40 * 1024 * 1024) throw new Exception("Fichier trop volumineux"); }
            deliver(new String(out.toByteArray(), StandardCharsets.UTF_8));
        } catch (Exception e) {
            Toast.makeText(this, "Lecture du fichier impossible : " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private void deliver(String text) {
        if (text == null || text.trim().isEmpty()) return;
        if (pageReady) web.evaluateJavascript("window.onUnieImport && window.onUnieImport(" + JSONObject.quote(text) + ")", null);
        else pendingImport = text;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE && fileCallback != null) {
            Uri[] res = null;
            if (resultCode == RESULT_OK) {
                if (data != null && data.getData() != null) res = new Uri[]{data.getData()};
                else if (cameraShot != null && cameraShot.length() > 0) res = new Uri[]{FileProvider.getUriForFile(this, "ht.uniemuso.app.files", cameraShot)};
            }
            fileCallback.onReceiveValue(res);
            fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){var m=document.getElementById('modal');if(m){m.remove();return 'modal'}" +
                "var a=document.querySelector('.app.menu-open');if(a){a.classList.remove('menu-open');return 'menu'}return ''})()", r -> {
            if (r == null || r.equals("\"\"")) moveTaskToBack(true);
        });
    }

    /** Canal des notifications, avec le son de l'application. Le son d'un canal ne change plus après sa création : d'où un nouveau nom. */
    static void createChannel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel old = nm.getNotificationChannel(OLD_CHANNEL);
        // Une personne qui avait bloqué les notifications garde son choix
        NotificationChannel ch = new NotificationChannel(CHANNEL, "UNIE-MUSO", old != null ? old.getImportance() : NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Anons, reyinyon, prè ak fich / Annonces, réunions, prêts et fiches");
        ch.setSound(sound(c), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(BUZZ);
        nm.createNotificationChannel(ch);
        if (old != null) nm.deleteNotificationChannel(OLD_CHANNEL);
    }
    static Uri sound(Context c) { return Uri.parse("android.resource://" + c.getPackageName() + "/raw/son_notifikasyon"); }
}
