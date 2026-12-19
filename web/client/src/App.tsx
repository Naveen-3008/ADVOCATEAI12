import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { AppProvider } from "./contexts/AppContext";
import { AskPage } from "./pages/AskPage";
import { HomePage } from "./pages/HomePage";
import { LegalHelpPage } from "./pages/LegalHelpPage";
import { MattersPage } from "./pages/MattersPage";
import { ProfilePage } from "./pages/ProfilePage";

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/ask" element={<AskPage />} />
            <Route path="/matters" element={<MattersPage />} />
            <Route path="/legal-help" element={<LegalHelpPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
