import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User
} from "firebase/auth";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getStrings, LANGUAGES, type LocalizedStrings } from "../data/i18n";
import { auth, googleProvider, isFirebaseConfigured } from "../lib/firebase";
import { ensureUserProfile, subscribeUserProfile } from "../lib/firestoreRepo";
import type { NyayaLanguageCode, ResponseMode, ThemePreference, UserProfile } from "../lib/types";

interface Toast {
  message: string;
  tone: "info" | "success" | "danger";
}

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  firebaseReady: boolean;
  profile: UserProfile | null;
  language: NyayaLanguageCode;
  setLanguage: (code: NyayaLanguageCode) => void;
  strings: LocalizedStrings;
  isRtl: boolean;
  responseMode: ResponseMode;
  setResponseMode: (mode: ResponseMode) => void;
  jurisdiction: string;
  setJurisdiction: (state: string) => void;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  toast: Toast | null;
  showToast: (message: string, tone?: Toast["tone"]) => void;
  clearToast: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const [language, setLanguageState] = useState<NyayaLanguageCode>(
    () => (localStorage.getItem("nyaya_lang") as NyayaLanguageCode) || "EN"
  );
  const [responseMode, setResponseModeState] = useState<ResponseMode>(
    () => (localStorage.getItem("nyaya_mode") as ResponseMode) || "QUICK_ANSWER"
  );
  const [jurisdiction, setJurisdictionState] = useState(
    () => localStorage.getItem("nyaya_state") || "Tamil Nadu"
  );
  const [theme, setThemeState] = useState<ThemePreference>(
    () => (localStorage.getItem("nyaya_theme") as ThemePreference) || "light"
  );

  // Light theme default; honor optional dark or system preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = theme === "system" ? (mq.matches ? "dark" : "light") : theme;
      document.documentElement.setAttribute("data-theme", resolved);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) {
        try {
          await ensureUserProfile(u.uid, u.displayName || "Citizen", u.email ?? undefined);
        } catch {
          // Profile may already exist or rules still loading
        }
      } else {
        setProfile(null);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user || !isFirebaseConfigured) return;
    return subscribeUserProfile(user.uid, (p) => {
      setProfile(p);
      if (p?.preferredLanguage) {
        setLanguageState(p.preferredLanguage);
        localStorage.setItem("nyaya_lang", p.preferredLanguage);
      }
      if (p?.jurisdictionState) {
        setJurisdictionState(p.jurisdictionState);
        localStorage.setItem("nyaya_state", p.jurisdictionState);
      }
    });
  }, [user]);

  const showToast = (message: string, tone: Toast["tone"] = "info") => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4200);
  };

  const setLanguage = (code: NyayaLanguageCode) => {
    setLanguageState(code);
    localStorage.setItem("nyaya_lang", code);
  };

  const setResponseMode = (mode: ResponseMode) => {
    setResponseModeState(mode);
    localStorage.setItem("nyaya_mode", mode);
  };

  const setJurisdiction = (state: string) => {
    setJurisdictionState(state);
    localStorage.setItem("nyaya_state", state);
  };

  const setTheme = (t: ThemePreference) => {
    setThemeState(t);
    localStorage.setItem("nyaya_theme", t);
  };

  const signInWithGoogle = async () => {
    if (!auth) {
      showToast("Firebase is not configured yet. Add VITE_FIREBASE_* keys in .env.", "danger");
      return;
    }
    await signInWithPopup(auth, googleProvider);
    setAuthModalOpen(false);
    showToast("Signed in successfully.", "success");
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebase is not configured yet.");
    await signInWithEmailAndPassword(auth, email, password);
    setAuthModalOpen(false);
    showToast("Signed in successfully.", "success");
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    if (!auth) throw new Error("Firebase is not configured yet.");
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    await ensureUserProfile(cred.user.uid, name.trim() || "Citizen", cred.user.email ?? undefined);
    setAuthModalOpen(false);
    showToast("Account created successfully.", "success");
  };

  const signOut = async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
    showToast("Signed out.", "info");
  };

  const isRtl = Boolean(LANGUAGES.find((l) => l.code === language)?.isRtl);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        firebaseReady: isFirebaseConfigured,
        profile,
        language,
        setLanguage,
        strings: getStrings(language),
        isRtl,
        responseMode,
        setResponseMode,
        jurisdiction,
        setJurisdiction,
        theme,
        setTheme,
        toast,
        showToast,
        clearToast: () => setToast(null),
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        signOut,
        authModalOpen,
        setAuthModalOpen
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
