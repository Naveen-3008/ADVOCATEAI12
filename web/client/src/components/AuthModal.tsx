import { Scale, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useApp } from "../contexts/AppContext";

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, firebaseReady, signInWithGoogle, signInWithEmail, registerWithEmail } =
    useApp();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
      } else {
        await registerWithEmail(name.trim(), email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-In failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Sign in to NYAYA AI">
      <div className="modal stack">
        <div className="row-between">
          <div className="row">
            <Scale size={22} color="#13325b" />
            <h2 className="h2">{mode === "signin" ? "Sign in to NYAYA AI" : "Create Account"}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={() => setAuthModalOpen(false)} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <p className="subtle" style={{ margin: 0 }}>
          Your chats, saved legal matters, court cases, and documents stay strictly private under your account.
        </p>

        {!firebaseReady && (
          <div className="banner banner-warning">
            Firebase web config is not set yet. Configure <code>VITE_FIREBASE_*</code> environment variables to
            enable sign-in and cloud sync.
          </div>
        )}

        {error && <div className="banner banner-danger">{error}</div>}

        <button type="button" className="btn btn-navy" disabled={busy || !firebaseReady} onClick={handleGoogle}>
          Continue with Google
        </button>

        <div className="subtle" style={{ textAlign: "center" }}>
          or use email &amp; password
        </div>

        <form className="stack-sm" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div>
              <label className="field-label" htmlFor="auth-name">
                Full Name
              </label>
              <input
                id="auth-name"
                className="input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
          )}
          <div>
            <label className="field-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              className="input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              className="input"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy || !firebaseReady}>
            {busy ? <span className="spinner" /> : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setMode(mode === "signin" ? "register" : "signin");
            setError("");
          }}
        >
          {mode === "signin" ? "Need an account? Register" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
