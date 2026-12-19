import { Download, LogOut, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { useApp } from "../contexts/AppContext";
import { INDIAN_STATES, LANGUAGES } from "../data/i18n";
import { deleteAllUserData, exportAllUserData, updateUserProfile } from "../lib/firestoreRepo";
import type { NyayaLanguageCode, ThemePreference } from "../lib/types";

export function ProfilePage() {
  const {
    user,
    firebaseReady,
    profile,
    theme,
    setTheme,
    language,
    setLanguage,
    jurisdiction,
    setJurisdiction,
    showToast,
    signOut,
    setAuthModalOpen
  } = useApp();

  const [hearingReminders, setHearingReminders] = useState(profile?.hearingRemindersEnabled ?? true);
  const [caseAlerts, setCaseAlerts] = useState(profile?.caseStatusAlertsEnabled ?? true);
  const [busy, setBusy] = useState(false);

  const handleSavePrefs = async () => {
    if (!user || !firebaseReady) {
      showToast("Preferences saved locally on this device.", "success");
      return;
    }
    setBusy(true);
    try {
      await updateUserProfile(user.uid, {
        preferredLanguage: language,
        jurisdictionState: jurisdiction,
        hearingRemindersEnabled: hearingReminders,
        caseStatusAlertsEnabled: caseAlerts
      });
      showToast("Preferences saved to your account.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save preferences.", "danger");
    } finally {
      setBusy(false);
    }
  };

  const handleExport = async () => {
    if (!user || !firebaseReady) {
      setAuthModalOpen(true);
      return;
    }
    setBusy(true);
    try {
      const json = await exportAllUserData(user.uid);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nyaya-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Personal data exported.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Export failed.", "danger");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!user || !firebaseReady) return;
    if (!window.confirm("Permanently delete all your saved chats, matters, cases, documents, and reminders?")) {
      return;
    }
    setBusy(true);
    try {
      await deleteAllUserData(user.uid);
      await signOut();
      showToast("All saved data deleted.", "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Deletion failed.", "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <h1 className="h1">Profile &amp; Settings</h1>

      <section className="card row-between">
        <div className="stack-sm" style={{ gap: 2 }}>
          <h2 className="h2">{user?.displayName || "Guest Visitor"}</h2>
          <span className="subtle">{user?.email || "Sign in to sync chats, matters, and tracked cases privately"}</span>
        </div>
        {user ? (
          <button type="button" className="btn btn-secondary" onClick={signOut}>
            <LogOut size={16} />
            Sign Out
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
            Sign In / Register
          </button>
        )}
      </section>

      <section className="card stack">
        <h2 className="h2">Appearance &amp; Language</h2>
        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="pref-theme">
              Theme
            </label>
            <select
              id="pref-theme"
              className="select"
              value={theme}
              onChange={(e) => setTheme(e.target.value as ThemePreference)}
            >
              <option value="light">Light (Default)</option>
              <option value="dark">Dark</option>
              <option value="system">System Default</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="pref-lang">
              AI Response Language
            </label>
            <select
              id="pref-lang"
              className="select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as NyayaLanguageCode)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel} — {l.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="pref-state">
              Default State / Jurisdiction
            </label>
            <select
              id="pref-state"
              className="select"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="stack-sm">
          <label className="row" style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={hearingReminders}
              onChange={(e) => setHearingReminders(e.target.checked)}
            />
            <span>Enable hearing date reminders</span>
          </label>
          <label className="row" style={{ cursor: "pointer" }}>
            <input type="checkbox" checked={caseAlerts} onChange={(e) => setCaseAlerts(e.target.checked)} />
            <span>Enable case status alerts</span>
          </label>
        </div>

        <div>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={handleSavePrefs}>
            Save Preferences
          </button>
        </div>
      </section>

      <section className="card stack">
        <div className="row">
          <ShieldCheck size={20} color="var(--success)" />
          <h2 className="h2">Privacy &amp; Data Controls</h2>
        </div>
        <p className="muted" style={{ margin: 0 }}>
          Every user&rsquo;s conversations, matters, tracked court records, and uploaded files are isolated under
          their own Firebase Auth ID. Gemini API calls run exclusively through the secure backend server.
        </p>
        <div className="row">
          <button type="button" className="btn btn-secondary" disabled={busy || !user} onClick={handleExport}>
            <Download size={16} />
            Export My Data (JSON)
          </button>
          <button type="button" className="btn btn-danger" disabled={busy || !user} onClick={handleDeleteAll}>
            <Trash2 size={16} />
            Delete All My Data
          </button>
        </div>
      </section>

      <div className="banner banner-info">
        <strong>Legal Disclaimer:</strong> NYAYA AI provides educational legal information and research support
        for India. It is not a law firm and does not constitute formal legal advice or create an advocate-client
        relationship. Always consult an enrolled Advocate for representation or court filings.
      </div>
    </div>
  );
}
