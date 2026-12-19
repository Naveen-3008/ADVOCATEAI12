import { FolderOpen, Globe, Home, LogIn, MessageSquare, Moon, Scale, Sun, User } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useApp } from "../contexts/AppContext";
import { LANGUAGES } from "../data/i18n";
import { AuthModal } from "./AuthModal";
import { InstallAppButton } from "./InstallAppButton";

export function Layout({ children }: { children: ReactNode }) {
  const { user, strings, language, setLanguage, theme, setTheme, setAuthModalOpen, toast, clearToast, isRtl } =
    useApp();

  const navItems = [
    { to: "/", label: strings.navHome, icon: Home, end: true },
    { to: "/ask", label: strings.navAsk, icon: MessageSquare },
    { to: "/matters", label: strings.navMatters, icon: FolderOpen },
    { to: "/legal-help", label: strings.navHelp, icon: Scale },
    { to: "/profile", label: strings.navProfile, icon: User }
  ];

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="sidebar-brand">
          <img src="/icons/nyaya-icon.jpg" alt="NYAYA AI logo" />
          <div>
            <div className="sidebar-brand-title">NYAYA AI</div>
            <div className="sidebar-brand-sub">Your Pocket Advocate</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="stack-sm">
          <div className="subtle" style={{ fontSize: "0.75rem" }}>
            Educational legal info only — consult a qualified Advocate for court representation.
          </div>
          <InstallAppButton />
          {!user && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setAuthModalOpen(true)}>
              <LogIn size={16} />
              Sign In
            </button>
          )}
        </div>
      </aside>

      <div className="main-wrap">
        <header className="topbar">
          <div className="topbar-brand">
            <img src="/icons/nyaya-icon.jpg" alt="NYAYA AI" className="topbar-logo" />
            <span>NYAYA AI</span>
          </div>

          <div className="topbar-actions">
            <label className="row" style={{ gap: 6 }} aria-label="Response language">
              <Globe size={16} />
              <select
                className="select"
                style={{ width: "auto", padding: "6px 10px", minHeight: 38, fontSize: "0.82rem" }}
                value={language}
                onChange={(e) => setLanguage(e.target.value as typeof language)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeLabel} ({l.label})
                  </option>
                ))}
              </select>
            </label>

            <InstallAppButton compact />

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {!user && (
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={() => setAuthModalOpen(true)}
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        <main className={`page-content ${isRtl ? "rtl" : ""}`}>{children}</main>
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 84,
            right: 16,
            left: 16,
            maxWidth: 420,
            marginLeft: "auto",
            zIndex: 70
          }}
        >
          <div className={`banner banner-${toast.tone} row-between`} style={{ boxShadow: "var(--shadow-md)" }}>
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={clearToast}
              style={{ border: 0, background: "transparent", cursor: "pointer", fontWeight: 700, color: "inherit" }}
              aria-label="Dismiss message"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      <AuthModal />
    </div>
  );
}
