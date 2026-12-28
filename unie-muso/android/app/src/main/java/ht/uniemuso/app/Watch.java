package ht.uniemuso.app;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Regarde sur le serveur s'il y a du nouveau, application fermée.
 * Tout ce qui est « métier » (quoi lire, quels textes afficher) vient de la page (19-watch.js) sous forme de JSON :
 * cette classe ne fait que lire, comparer avec ce qui est déjà connu, et remplir les textes.
 * Les droits sont ceux de la personne : le serveur refuse tout ce que son compte ne peut pas lire.
 */
final class Watch {
    static String TOKEN_URL = "https://securetoken.googleapis.com/v1/token?key=";
    static String DATA_URL = "https://firestore.googleapis.com/v1/projects/";

    static final class Note { final String key, title, text; Note(String k, String t, String x) { key = k; title = t; text = x; } }
    /** L'accès a été retiré ou le mot de passe a changé : on arrête de regarder. */
    static final class Refused extends IOException { Refused(String m) { super(m); } }

    private final JSONObject conf;
    private final Set<String> known = new LinkedHashSet<>();
    /** Jeton de connexion renouvelé, à garder s'il a changé. */
    String refresh;

    Watch(JSONObject conf, String refresh, JSONArray known) {
        this.conf = conf; this.refresh = refresh;
        for (int i = 0; i < known.length(); i++) this.known.add(known.optString(i));
    }

    JSONArray known() {
        List<String> l = new ArrayList<>(known);
        return new JSONArray(l.subList(Math.max(0, l.size() - 600), l.size()));
    }

    /** Pas de lecture la nuit : [heure de début, heure de fin]. */
    static boolean quiet(JSONObject conf, int hour) {
        JSONArray n = conf.optJSONArray("nwit"); if (n == null) return false;
        int a = n.optInt(0), b = n.optInt(1); return a > b ? hour >= a || hour < b : hour >= a && hour < b;
    }

    List<Note> run() throws IOException, JSONException {
        String id = idToken(); List<Note> out = new ArrayList<>(); String base = DATA_URL + conf.getString("pwoje") + "/databases/(default)/documents";
        JSONArray q = conf.optJSONArray("q");
        for (int i = 0; q != null && i < q.length(); i++) {
            JSONObject c = q.getJSONObject(i); JSONArray r;
            try { r = new JSONArray(call(base + ":runQuery", "application/json", query(c).toString(), id)); }
            catch (Refused e) { if (c.optBoolean("opsyon")) continue; throw e; }
            for (int k = 0; k < r.length(); k++) { JSONObject d = r.getJSONObject(k).optJSONObject("document"); if (d != null) look(c, d, out); }
        }
        JSONArray docs = conf.optJSONArray("d");
        for (int i = 0; docs != null && i < docs.length(); i++) {
            JSONObject c = docs.getJSONObject(i);
            try { look(c, new JSONObject(call(base + "/" + c.getString("p"), null, null, id)), out); } catch (Refused e) { /* fiche supprimée ou plus lisible */ }
        }
        return out;
    }

    private String idToken() throws IOException, JSONException {
        JSONObject r = new JSONObject(call(TOKEN_URL + URLEncoder.encode(conf.getString("kle"), "UTF-8"), "application/x-www-form-urlencoded",
                "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(refresh, "UTF-8"), null));
        refresh = r.optString("refresh_token", refresh); return r.getString("id_token");
    }

    private static JSONObject query(JSONObject c) throws JSONException {
        String v = c.getString("v"); Matcher m = Pattern.compile("@(\\d+)j").matcher(v);
        if (m.matches()) {
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC"));
            v = f.format(new Date(System.currentTimeMillis() - Long.parseLong(m.group(1)) * 86400000L));
        }
        return new JSONObject().put("structuredQuery", new JSONObject()
                .put("from", new JSONArray().put(new JSONObject().put("collectionId", c.getString("c"))))
                .put("where", new JSONObject().put("fieldFilter", new JSONObject()
                        .put("field", new JSONObject().put("fieldPath", c.getString("f"))).put("op", c.getString("op")).put("value", new JSONObject().put("stringValue", v))))
                .put("limit", c.optInt("max", 20)));
    }

    private static String call(String url, String type, String body, String token) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setConnectTimeout(20000); h.setReadTimeout(20000);
            if (token != null) h.setRequestProperty("Authorization", "Bearer " + token);
            if (body != null) { h.setRequestMethod("POST"); h.setDoOutput(true); h.setRequestProperty("Content-Type", type); h.getOutputStream().write(body.getBytes(StandardCharsets.UTF_8)); }
            int code = h.getResponseCode();
            if (code == 400 || code == 401 || code == 403 || code == 404) throw new Refused("" + code);
            if (code != 200) throw new IOException("" + code);
            try (InputStream in = h.getInputStream(); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
                byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 4000000) throw new IOException("taille"); }
                return new String(o.toByteArray(), StandardCharsets.UTF_8);
            }
        } finally { h.disconnect(); }
    }

    /** Un document reçu : nouveau, ou changé (champs « siy »), et une phrase prévue pour lui ? */
    private void look(JSONObject c, JSONObject doc, List<Note> out) throws JSONException {
        String name = doc.getString("name"); JSONObject f = doc.optJSONObject("fields"); if (f == null) return;
        String key = name.substring(name.indexOf("/documents/") + 11); JSONArray s = c.optJSONArray("siy");
        for (int i = 0; s != null && i < s.length(); i++) key += "|" + value(f, s.getString(i));
        if (known.contains(key)) return;
        known.add(key);
        JSONObject skip = c.optJSONObject("sote"); if (skip != null && fits(skip, f)) return;
        JSONArray r = c.getJSONArray("r");
        for (int i = 0; i < r.length(); i++) {
            JSONObject x = r.getJSONObject(i); JSONObject cond = x.optJSONObject("si");
            if (cond == null || fits(cond, f)) { if (x.has("ti")) out.add(new Note(key, fill(x.getString("ti"), f), fill(x.optString("tx"), f))); return; }
        }
    }

    private static boolean fits(JSONObject cond, JSONObject f) throws JSONException {
        for (Iterator<String> it = cond.keys(); it.hasNext(); ) {
            String k = it.next(), want = cond.getString(k), v = value(f, k); boolean empty = v.isEmpty() || v.equals("0");
            if (want.equals("*") ? empty : want.equals("!") ? !empty : !want.equals(v)) return false;
        }
        return true;
    }

    /** Valeur d'un champ « a.b » de Firestore, en texte ; une liste donne son nombre d'éléments. */
    private static String value(JSONObject fields, String path) {
        JSONObject cur = fields; String[] p = path.split("\\.");
        for (int i = 0; i < p.length; i++) {
            JSONObject v = cur.optJSONObject(p[i]); if (v == null) return "";
            if (i < p.length - 1) { v = v.optJSONObject("mapValue"); cur = v == null ? null : v.optJSONObject("fields"); if (cur == null) return ""; continue; }
            if (v.has("arrayValue")) { JSONArray a = v.optJSONObject("arrayValue").optJSONArray("values"); return a == null ? "0" : "" + a.length(); }
            if (v.has("doubleValue")) { double d = v.optDouble("doubleValue"); return d == Math.rint(d) ? "" + (long) d : "" + d; }
            for (String t : new String[]{"stringValue", "integerValue", "booleanValue", "timestampValue"}) if (v.has(t)) return v.optString(t);
        }
        return "";
    }

    /** Remplace {champ}, {champ|m} (argent), {champ|d} (date) et {champ|h} (heure). */
    private String fill(String s, JSONObject f) {
        Matcher m = Pattern.compile("\\{([\\w.]+)(?:\\|(\\w))?\\}").matcher(s); StringBuffer b = new StringBuffer();
        while (m.find()) {
            String v = value(f, m.group(1)), k = m.group(2) == null ? "" : m.group(2);
            try {
                if (k.equals("m")) v = String.format(Locale.FRANCE, "%,d", Math.round(Double.parseDouble(v))).replaceAll("[^0-9-]", " ") + " HTG";
                else if (k.equals("d")) { String[] p = v.split("/"); v = Integer.parseInt(p[0]) + " " + conf.getJSONArray("mwa").getString(Integer.parseInt(p[1]) - 1); }
                else if (k.equals("h") && v.endsWith(":00")) v = conf.getJSONArray("le").getString(Integer.parseInt(v.split(":")[0]));
            } catch (Exception e) { /* texte tel quel */ }
            m.appendReplacement(b, Matcher.quoteReplacement(v));
        }
        m.appendTail(b); String t = b.toString().trim(); return t.length() > 300 ? t.substring(0, 297) + "…" : t;
    }
}
