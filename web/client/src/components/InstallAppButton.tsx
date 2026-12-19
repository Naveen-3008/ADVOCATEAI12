import { Download, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "../contexts/AppContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallAppButton({ compact = false }: { compact?: boolean }) {
  const { showToast } = useApp();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const isIos =
    typeof navigator !== "undefined" &&
    (/iphone|ipad|ipod/i.test(navigator.userAgent || "") ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      showToast("NYAYA AI added to your Home Screen.", "success");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [showToast]);

  if (isInstalled) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setIsInstalled(true);
        }
      } finally {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowIosGuide(true);
  };

  return (
    <>
      <button
        type="button"
        className={compact ? "icon-btn" : "btn btn-secondary btn-sm"}
        onClick={handleInstall}
        aria-label="Install NYAYA AI app"
        title="Install app on this device"
      >
        <Download size={compact ? 18 : 16} />
        {!compact && <span>Install App</span>}
      </button>

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install NYAYA AI from your browser"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(11, 32, 61, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 90
          }}
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className="card stack-sm"
            style={{ width: "100%", maxWidth: 400 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row-between">
              <h3 className="h3" style={{ margin: 0 }}>
                Install NYAYA AI
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowIosGuide(false)}
                aria-label="Close install instructions"
              >
                <X size={18} />
              </button>
            </div>
            {isIos ? (
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: "0.92rem", lineHeight: 1.5 }}>
                <li>Tap the <strong>Share</strong> icon in Safari.</li>
                <li>Select <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> in the top-right corner.</li>
              </ol>
            ) : (
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: "0.92rem", lineHeight: 1.5 }}>
                <li>Open your browser menu (<strong>&#8942;</strong> in Chrome).</li>
                <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>Confirm <strong>Install</strong> &mdash; no APK needed.</li>
              </ol>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowIosGuide(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
