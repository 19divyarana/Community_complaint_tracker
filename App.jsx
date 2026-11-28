import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getAuth, saveAuth, setUnauthorizedHandler } from "./api";
import { clearCache } from "./cache";
import { toast } from "./toast";
import { hueFrom } from "./utils";
import AuthPage from "./components/AuthPage.jsx";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Feed from "./components/Feed.jsx";
import ComplaintForm from "./components/ComplaintForm.jsx";

export default function App() {
  const qc = useQueryClient();
  const [auth, setAuth] = useState(getAuth);
  const [view, setView] = useState("feed");
  const [showForm, setShowForm] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    document.documentElement.style.setProperty("--hue", hueFrom(auth?.communityName || "Complaint Hub"));
  }, [auth]);

  const logout = useCallback(() => {
    saveAuth(null); clearCache(); qc.clear(); setAuth(null); setView("feed");
  }, [qc]);

  useEffect(() => {
    setUnauthorizedHandler(() => { toast("Session expired — please log in again", "err"); logout(); });
  }, [logout]);

  const onAuth = (data) => { saveAuth(data); setAuth(data); toast(`Welcome, ${data.name}! 👋`); };
  const toggleDark = () => setDark((d) => !d);

  if (!auth) return <AuthPage onAuth={onAuth} dark={dark} toggleDark={toggleDark} />;

  return (
    <>
      <Navbar auth={auth} view={view} setView={setView} onNew={() => setShowForm(true)}
        onLogout={logout} dark={dark} toggleDark={toggleDark} />
      <main className="container">
        <Hero auth={auth} onNew={() => setShowForm(true)} />
        <Feed key={view} mode={view} auth={auth} onNew={() => setShowForm(true)} />
      </main>
      {showForm && <ComplaintForm onClose={() => setShowForm(false)} onDone={() => { setShowForm(false); setView("feed"); }} />}
    </>
  );
}
