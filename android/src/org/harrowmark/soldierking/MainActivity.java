package org.harrowmark.soldierking;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/** The whole game is the web pages in assets/; this is only a full-screen frame around them. Nothing is fetched from the network. */
public class MainActivity extends Activity {
  private WebView web; private long backAt;

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setDatabaseEnabled(true);
    s.setAllowFileAccess(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setSupportZoom(false); s.setBuiltInZoomControls(false); s.setTextZoom(100);
    web.setWebViewClient(new WebViewClient());      // links between the pages stay inside the frame
    web.setWebChromeClient(new WebChromeClient());
    web.setBackgroundColor(0xff0b090e); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    setContentView(web);
    if (saved == null) web.loadUrl("file:///android_asset/index.html"); else web.restoreState(saved);
  }
  private void immersive() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }
  @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) immersive(); }
  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
  @Override public void onBackPressed() {      // the back key must not throw a reign away: twice to leave
    long now = System.currentTimeMillis(); if (now - backAt < 2000) { super.onBackPressed(); return; }
    backAt = now; Toast.makeText(this, "Press back again to leave", Toast.LENGTH_SHORT).show();
  }
}
