package in.neota.demo;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Build;
import android.speech.*;
import android.speech.tts.TextToSpeech;
import android.view.WindowInsets;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONObject;

@SuppressWarnings("deprecation")
public final class Main extends Activity {
    private static final String PAGE = "https://appassets.androidplatform.net/Neota.html";
    private static final int SPEECH = 17;
    private WebView page;
    private TextToSpeech tts;
    private boolean ready, initialized, listening;
    private String pending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        page = new WebView(this);
        page.setBackgroundColor(0xff201e32);
        android.widget.FrameLayout frame = new android.widget.FrameLayout(this);
        frame.setBackgroundColor(0xff201e32);
        frame.addView(page);
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets pads = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(pads.left, pads.top, pads.right, pads.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        WebSettings options = page.getSettings();
        options.setAllowFileAccess(false);
        options.setAllowContentAccess(false);
        options.setDomStorageEnabled(true);
        options.setJavaScriptEnabled(true);
        options.setMediaPlaybackRequiresUserGesture(true);
        options.setGeolocationEnabled(false);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
                if (r.isForMainFrame() && PAGE.equals(r.getUrl().toString())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", getAssets().open("Neota.html"));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }
        });
        page.addJavascriptInterface(new Voice(), "Native");
        page.loadUrl(PAGE);
        tts = new TextToSpeech(this, status -> page.post(() -> {
            if (isDestroyed()) return;
            initialized = true;
            ready = status == TextToSpeech.SUCCESS && tts.setLanguage(Locale.forLanguageTag("hi-IN")) >= 0;
            if (pending != null) say(pending);
        }));
    }

    private void callback(String expression) {
        if (!isDestroyed() && PAGE.equals(page.getUrl())) page.evaluateJavascript(expression, null);
    }
    private void say(String text) {
        if (!initialized) { pending = text; return; }
        pending = null;
        if (!ready || tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "neota") == TextToSpeech.ERROR)
            callback("window.voiceUnavailable && window.voiceUnavailable()");
    }

    private void silence() {
        pending = null;
        if (ready) tts.stop();
    }
    @Override public void onBackPressed() {
        if (recognizer != null) { fail("cancel"); return; }
        if (PAGE.equals(page.getUrl())) page.evaluateJavascript("if(window.goBack) window.goBack(); else Native.closeApp()", null);
        else finish();
    }
    private final class Voice {
        @JavascriptInterface public void closeApp() { runOnUiThread(() -> finish()); }
        @JavascriptInterface public void speak(String text) {
            runOnUiThread(() -> { if (!isDestroyed() && text != null && !listening) say(text); });
        }
        @JavascriptInterface public void stop() { runOnUiThread(() -> silence()); }
        @JavascriptInterface public void listen() { runOnUiThread(() -> begin()); }
        @JavascriptInterface public void cancelMic() { runOnUiThread(() -> resetMic()); }
        @JavascriptInterface public void alternative() { runOnUiThread(() -> external()); }
        @JavascriptInterface public void micSettings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        android.net.Uri.parse("package:" + getPackageName()))); }
                catch (RuntimeException ignored) { fail("permission"); }
            });
        }
    }

    private static final int MIC = 18;
    private static final String AUDIO = android.Manifest.permission.RECORD_AUDIO;
    private SpeechRecognizer recognizer;
    private final Runnable timeout = () -> { if (recognizer != null) fail("timeout"); };

    private Intent request() {
        return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "hi-IN")
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
            .putExtra(RecognizerIntent.EXTRA_PROMPT, "नाम या गाँव बोलिए");
    }
    private void resetMic() {
        listening = false;
        page.removeCallbacks(timeout);
        SpeechRecognizer old = recognizer;
        recognizer = null;
        if (old != null) {
            try { old.cancel(); } catch (RuntimeException ignored) {}
            old.destroy();
        }
    }
    private void fail(String reason) {
        resetMic();
        callback("window.failed(" + JSONObject.quote(reason) + ")");
    }
    private void finishSpeech(ArrayList<String> results) {
        org.json.JSONArray options = new org.json.JSONArray();
        if (results != null) for (String value : results) {
            if (value != null && !value.trim().isEmpty()) options.put(value.trim());
            if (options.length() == 5) break;
        }
        if (options.length() == 0) { fail("empty"); return; }
        resetMic();
        callback("window.heard(" + options.toString() + ")");
    }
    private void external() {
        if (listening || isDestroyed()) return;
        silence();
        listening = true;
        try { startActivityForResult(request(), SPEECH); }
        catch (RuntimeException ex) { fail("service"); }
    }
    private void begin() {
        if (listening || isDestroyed()) return;
        silence();
        listening = true;
        if (checkSelfPermission(AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{AUDIO}, MIC);
        } else startMic();
    }
    @Override public void onRequestPermissionsResult(int id, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(id, permissions, grants);
        if (id != MIC || !listening) return;
        if (grants.length > 0 && grants[0] == android.content.pm.PackageManager.PERMISSION_GRANTED) startMic();
        else fail("permission");
    }
    private void startMic() {
        try {
            if (SpeechRecognizer.isRecognitionAvailable(this))
                recognizer = SpeechRecognizer.createSpeechRecognizer(this);
            else if (Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(this))
                recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
            else { resetMic(); external(); return; }
            final SpeechRecognizer session = recognizer;
            session.setRecognitionListener(new RecognitionListener() {
                public void onReadyForSpeech(Bundle b) {
                    if (recognizer == session) callback("window.micReady()");
                }
                public void onBeginningOfSpeech() {}
                public void onRmsChanged(float rms) {}
                public void onBufferReceived(byte[] bytes) {}
                public void onEndOfSpeech() {
                    if (recognizer == session) callback("window.micProcessing()");
                }
                public void onPartialResults(Bundle b) {}
                public void onEvent(int i, Bundle b) {}
                public void onResults(Bundle b) {
                    if (recognizer == session) finishSpeech(b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION));
                }
                public void onError(int code) {
                    if (recognizer != session) return;
                    switch (code) {
                        case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: fail("permission"); break;
                        case SpeechRecognizer.ERROR_NETWORK:
                        case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: fail("network"); break;
                        case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
                        case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE: fail("language"); break;
                        case SpeechRecognizer.ERROR_NO_MATCH:
                        case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: fail("empty"); break;
                        case SpeechRecognizer.ERROR_AUDIO:
                        case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: fail("busy"); break;
                        default: fail("service");
                    }
                }
            });
            page.postDelayed(timeout, 18000);
            session.startListening(request());
        } catch (SecurityException denied) { fail("permission"); }
          catch (RuntimeException ex) { resetMic(); external(); }
    }
    @Override protected void onActivityResult(int id, int result, Intent data) {
        super.onActivityResult(id, result, data);
        if (id == SPEECH && listening) finishSpeech(result == RESULT_OK && data != null
                ? data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null);
    }

    @Override protected void onStop() {
        if (recognizer != null) fail("cancel");
        silence();
        super.onStop();
    }
    @Override protected void onDestroy() {
        resetMic();
        ready = false;
        if (tts != null) tts.shutdown();
        page.removeJavascriptInterface("Native");
        ((android.view.ViewGroup)page.getParent()).removeView(page);
        page.destroy();
        super.onDestroy();
    }
}
