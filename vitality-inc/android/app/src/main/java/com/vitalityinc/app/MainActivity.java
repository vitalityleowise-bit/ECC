package com.vitalityinc.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;

import androidx.fragment.app.FragmentActivity;
import androidx.webkit.WebViewAssetLoader;

/** Fenêtre unique : la page VITALITY-INC.html dans une WebView, avec le pont « VitalityNative ». */
public class MainActivity extends FragmentActivity {
    static final String CHANNEL = "vitality-rapel";
    private static final int REQ_FILE = 41;
    private static final String HOST = "https://" + WebViewAssetLoader.DEFAULT_DOMAIN + "/";
    private static final String PAGE = HOST + "assets/VITALITY-INC.html";
    private WebView web;
    Updater updater;
    private ValueCallback<Uri[]> fileCallback;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        createChannel(this);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        updater = new Updater(this);
        web.addJavascriptInterface(new NativeBridge(this, web), "VitalityNative");
        final WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                // Mise à jour vérifiée : même adresse que la page de l'APK
                byte[] page = updater.page();
                if (page != null && PAGE.equals(req.getUrl().toString())) return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(page));
                return assets.shouldInterceptRequest(req.getUrl());
            }
            /** La fenêtre qui a accès au coffre n'affiche jamais une autre page. */
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith(HOST + "assets/")) return false;
                if (url.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, req.getUrl())); } catch (Exception e) { /* pas de navigateur */ }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(Intent.createChooser(i, "Chwazi yon fichye"), REQ_FILE); }
                catch (Exception e) { fileCallback = null; return false; }
                return true;
            }
        });
        loadPage();
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
        }
        if (Build.VERSION.SDK_INT <= 28 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 8);
        }
    }

    /** Ouvre la dernière page vérifiée (mise à jour, sinon celle de l'APK). */
    void loadPage() { updater.pick(); web.loadUrl(PAGE); }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_FILE || fileCallback == null) return;
        fileCallback.onReceiveValue(resultCode == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
        fileCallback = null;
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.onVitalityBack?window.onVitalityBack():''", r -> { if (r == null || r.equals("\"\"") || r.equals("null")) moveTaskToBack(true); });
    }

    static void createChannel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Rapèl", NotificationManager.IMPORTANCE_DEFAULT);
        ch.setDescription("Sa ki pou fèt jodi a");
        c.getSystemService(NotificationManager.class).createNotificationChannel(ch);
    }
}
