(function () {
  "use strict";

  const cfg = window.NYAYA_CONFIG;
  if (!cfg) return;

  function isSafeHttpsUrl(value) {
    if (typeof value !== "string" || !value.trim()) return false;
    try {
      const parsed = new URL(value, window.location.origin);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    const mb = bytes / (1024 * 1024);
    return mb.toFixed(1) + " MB";
  }

  function showStatus(message, tone, progressPercent) {
    const box = document.getElementById("download-status");
    const text = document.getElementById("download-status-text");
    const track = document.getElementById("download-progress-track");
    const bar = document.getElementById("download-progress-bar");
    if (!box || !text) return;

    box.hidden = false;
    box.classList.remove("is-warn", "is-success");
    if (tone === "warn") box.classList.add("is-warn");
    if (tone === "success") box.classList.add("is-success");
    text.textContent = message;

    if (track && bar) {
      if (typeof progressPercent === "number") {
        track.hidden = false;
        const clamped = Math.max(0, Math.min(100, progressPercent));
        bar.style.width = clamped + "%";
      } else {
        track.hidden = true;
        bar.style.width = "0%";
      }
    }
  }

  // Register Service Worker so mobile browsers allow direct PWA installation
  const basePath = document.documentElement.getAttribute("data-base") || ".";
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", function () {
      try {
        const swUrl = new URL(basePath + "/sw.js", window.location.href);
        const scopeUrl = new URL(basePath + "/", window.location.href);
        navigator.serviceWorker.register(swUrl.href, { scope: scopeUrl.pathname }).catch(function () {
          // Silent fallback if browser blocks SW registration
        });
      } catch {
        // ignore URL resolution issues
      }
    });
  }

  // Populate verified metadata safely via textContent
  setText("meta-version", "v" + cfg.version + " (code " + cfg.versionCode + ")");
  setText("hero-version", "Version " + cfg.version);
  setText("hero-size", "No APK needed");
  setText("hero-android", "Android & iPhone");
  setText("spec-version", cfg.version + " (Build " + cfg.versionCode + ")");
  setText("spec-release-date", cfg.releaseDate);
  setText("spec-package", cfg.packageId);
  setText("spec-size", cfg.apkSizeLabel + " (" + cfg.apkSizeBytes.toLocaleString("en-US") + " bytes)");
  setText("spec-min-android", cfg.minAndroid);
  setText("spec-target-android", cfg.targetAndroid);
  setText("spec-sha256", cfg.apkSha256);

  const supportLinks = document.querySelectorAll("[data-support-email]");
  supportLinks.forEach(function (link) {
    link.textContent = cfg.supportEmail;
    link.setAttribute("href", "mailto:" + cfg.supportEmail);
  });

  // Configure Online Web App button
  const onlineBtn = document.getElementById("open-online-btn");
  if (onlineBtn) {
    if (isSafeHttpsUrl(cfg.onlineAppUrl)) {
      onlineBtn.setAttribute("href", cfg.onlineAppUrl);
      onlineBtn.setAttribute("rel", "noopener noreferrer");
      onlineBtn.setAttribute("target", "_blank");
    } else {
      onlineBtn.hidden = true;
    }
  }

  // --- Mobile Browser Install (PWA) ---
  let deferredInstallPrompt = null;
  const installBtn = document.getElementById("install-pwa-btn");
  const installBtnLabel = document.getElementById("install-pwa-label");
  const headerInstallBtn = document.getElementById("header-install-btn");
  const guidePanel = document.getElementById("pwa-install-guide");
  const guideCloseBtn = document.getElementById("pwa-guide-close");
  const tabAndroid = document.getElementById("pwa-tab-android");
  const tabIos = document.getElementById("pwa-tab-ios");
  const panelAndroid = document.getElementById("pwa-steps-android");
  const panelIos = document.getElementById("pwa-steps-ios");
  const banner = document.getElementById("pwa-floating-banner");
  const bannerInstallBtn = document.getElementById("pwa-banner-install");
  const bannerDismissBtn = document.getElementById("pwa-banner-dismiss");

  const userAgent = navigator.userAgent || "";
  const isIos =
    /iphone|ipad|ipod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  function setGuidePlatform(platform) {
    const showIos = platform === "ios";
    if (tabAndroid && tabIos) {
      tabAndroid.classList.toggle("is-active", !showIos);
      tabIos.classList.toggle("is-active", showIos);
      tabAndroid.setAttribute("aria-selected", String(!showIos));
      tabIos.setAttribute("aria-selected", String(showIos));
    }
    if (panelAndroid && panelIos) {
      panelAndroid.hidden = showIos;
      panelIos.hidden = !showIos;
    }
  }

  function openGuide() {
    setGuidePlatform(isIos ? "ios" : "android");
    if (guidePanel) {
      guidePanel.hidden = false;
      guidePanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function markInstalled() {
    if (installBtn && installBtnLabel) {
      installBtn.classList.add("is-installed");
      installBtnLabel.textContent = "NYAYA AI INSTALLED";
    }
    if (headerInstallBtn) {
      headerInstallBtn.textContent = "Installed";
    }
    if (banner) {
      banner.hidden = true;
    }
    if (guidePanel) {
      guidePanel.hidden = true;
    }
  }

  if (tabAndroid) {
    tabAndroid.addEventListener("click", function () {
      setGuidePlatform("android");
    });
  }
  if (tabIos) {
    tabIos.addEventListener("click", function () {
      setGuidePlatform("ios");
    });
  }
  if (guideCloseBtn && guidePanel) {
    guideCloseBtn.addEventListener("click", function () {
      guidePanel.hidden = true;
    });
  }
  if (bannerDismissBtn && banner) {
    bannerDismissBtn.addEventListener("click", function () {
      banner.hidden = true;
      try {
        sessionStorage.setItem("nyaya_pwa_banner_dismissed", "1");
      } catch {
        // ignore storage restrictions
      }
    });
  }

  if (isStandalone) {
    markInstalled();
  }

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (isStandalone) return;

    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem("nyaya_pwa_banner_dismissed") === "1";
    } catch {
      dismissed = false;
    }
    if (banner && !dismissed) {
      banner.hidden = false;
    }
  });

  window.addEventListener("appinstalled", function () {
    deferredInstallPrompt = null;
    markInstalled();
    showStatus("NYAYA AI has been added to your Home Screen.", "success", null);
  });

  async function triggerInstall() {
    if (isStandalone) {
      showStatus("NYAYA AI is already installed on this device.", "success", null);
      return;
    }

    if (deferredInstallPrompt) {
      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          markInstalled();
          showStatus("Installing NYAYA AI to your Home Screen...", "success", null);
        } else {
          showStatus("Install canceled. Tap Install anytime from your browser menu.", "info", null);
        }
      } catch {
        openGuide();
      } finally {
        deferredInstallPrompt = null;
        if (banner) banner.hidden = true;
      }
      return;
    }

    openGuide();
    showStatus(
      isIos
        ? "On iPhone/iPad Safari, tap Share and choose 'Add to Home Screen'."
        : "Use the quick steps below to install NYAYA AI straight from your browser menu.",
      "info",
      null
    );
  }

  if (installBtn) {
    installBtn.addEventListener("click", function (event) {
      event.preventDefault();
      triggerInstall();
    });
  }
  if (headerInstallBtn) {
    headerInstallBtn.addEventListener("click", function (event) {
      event.preventDefault();
      triggerInstall();
    });
  }
  if (bannerInstallBtn) {
    bannerInstallBtn.addEventListener("click", function (event) {
      event.preventDefault();
      triggerInstall();
    });
  }

  // Signed release vs pending release indicator (optional APK section)
  const statusBanner = document.getElementById("spec-status-banner");
  const statusBannerText = document.getElementById("spec-status-text");
  const hasLiveApk = isSafeHttpsUrl(cfg.apkDownloadUrl);

  if (statusBanner && statusBannerText) {
    if (hasLiveApk && cfg.isSignedRelease) {
      statusBanner.classList.add("is-signed");
      statusBannerText.textContent =
        "Signed Android Release APK available over HTTPS. Browser install is also available above.";
    } else if (hasLiveApk) {
      statusBannerText.textContent =
        "APK hosted over HTTPS (non-production build). Verify the SHA-256 checksum below before installing.";
    } else {
      statusBannerText.textContent =
        "You can install NYAYA AI directly from your mobile browser above — no APK needed. Optional signed APK is pending keystore setup.";
    }
  }

  // Configure optional APK Download button inside Release Details
  const downloadBtn = document.getElementById("download-apk-btn");
  const downloadBtnLabel = document.getElementById("download-apk-label");
  let isDownloading = false;

  if (downloadBtn && downloadBtnLabel) {
    if (!hasLiveApk) {
      downloadBtn.classList.add("is-pending");
      downloadBtnLabel.textContent = "OPTIONAL: ANDROID APK (PENDING SIGNING)";
    }

    downloadBtn.addEventListener("click", async function (event) {
      event.preventDefault();
      if (isDownloading) return;

      if (!hasLiveApk) {
        showStatus(
          "No APK is required to install from your mobile browser — tap 'INSTALL NYAYA AI APP' above. A signed release APK can still be built later via GitHub Actions (tag v1.0.0).",
          "warn",
          null
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      isDownloading = true;
      downloadBtn.setAttribute("aria-busy", "true");
      showStatus("Connecting to secure download host...", "info", 5);

      try {
        const response = await fetch(cfg.apkDownloadUrl, { mode: "cors" });
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        const totalHeader = response.headers.get("Content-Length");
        const totalBytes = totalHeader ? parseInt(totalHeader, 10) : cfg.apkSizeBytes;

        if (!response.body || !response.body.getReader) {
          window.location.assign(cfg.apkDownloadUrl);
          showStatus("Download started in your browser.", "success", 100);
          return;
        }

        const reader = response.body.getReader();
        const chunks = [];
        let receivedBytes = 0;

        while (true) {
          const result = await reader.read();
          if (result.done) break;
          chunks.push(result.value);
          receivedBytes += result.value.byteLength;

          if (totalBytes > 0) {
            const pct = Math.min(99, Math.round((receivedBytes / totalBytes) * 100));
            showStatus(
              "Downloading " +
                formatBytes(receivedBytes) +
                " of " +
                formatBytes(totalBytes) +
                " (" +
                pct +
                "%)",
              "info",
              pct
            );
          } else {
            showStatus("Downloading " + formatBytes(receivedBytes) + "...", "info", 45);
          }
        }

        const blob = new Blob(chunks, {
          type: "application/vnd.android.package-archive"
        });
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = cfg.apkFileName || "NYAYA-AI.apk";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(function () {
          URL.revokeObjectURL(objectUrl);
        }, 60000);

        showStatus(
          "Download complete (" +
            formatBytes(receivedBytes) +
            "). Open the APK file to install and verify the SHA-256 checksum.",
          "success",
          100
        );
      } catch (_err) {
        const anchor = document.createElement("a");
        anchor.href = cfg.apkDownloadUrl;
        anchor.rel = "noopener noreferrer";
        anchor.setAttribute("download", cfg.apkFileName || "NYAYA-AI.apk");
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        showStatus(
          "Direct HTTPS download started in your browser. If it does not begin, check your browser downloads panel.",
          "info",
          null
        );
      } finally {
        isDownloading = false;
        downloadBtn.removeAttribute("aria-busy");
      }
    });
  }

  // Copy SHA-256 checksum button
  const copyBtn = document.getElementById("copy-sha256-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async function () {
      try {
        await navigator.clipboard.writeText(cfg.apkSha256);
        const original = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(function () {
          copyBtn.textContent = original;
        }, 2000);
      } catch {
        const range = document.createRange();
        const shaEl = document.getElementById("spec-sha256");
        if (shaEl) {
          range.selectNodeContents(shaEl);
          const sel = window.getSelection();
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
      }
    });
  }
})();
