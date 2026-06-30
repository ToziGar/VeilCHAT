import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "@/context/AppContext";
import MobileFrame from "@/components/MobileFrame";
import GhostLock from "@/components/GhostLock";
import Onboarding from "@/screens/Onboarding";
import ChatList from "@/screens/ChatList";
import Chat from "@/screens/Chat";
import AddContact from "@/screens/AddContact";
import Verify from "@/screens/Verify";
import Settings from "@/screens/Settings";
import MyIdentity from "@/screens/MyIdentity";

function Shell() {
  const { identity, locked, settings, lock } = useApp();

  // Privacy screen: blur the app when it loses focus / is backgrounded.
  useEffect(() => {
    const onHide = () => {
      if (settings.privacyScreen && document.visibilityState === "hidden") {
        document.body.classList.add("privacy-blur");
        lock();
      }
    };
    const onShow = () => {
      if (document.visibilityState === "visible") {
        document.body.classList.remove("privacy-blur");
      }
    };
    document.addEventListener("visibilitychange", onHide);
    document.addEventListener("visibilitychange", onShow);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [settings.privacyScreen, lock]);

  if (!identity) {
    return (
      <MobileFrame>
        <Onboarding />
      </MobileFrame>
    );
  }

  return (
    <MobileFrame>
      {locked && <GhostLock />}
      <Routes>
        <Route path="/" element={<ChatList />} />
        <Route path="/chat/:id" element={<Chat />} />
        <Route path="/add" element={<AddContact />} />
        <Route path="/verify/:id" element={<Verify />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/me" element={<MyIdentity />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MobileFrame>
  );
}

function App() {
  useEffect(() => {
    document.title = "VeilChat — Mensajería cifrada";
  }, []);
  return (
    <div className="App">
      <BrowserRouter>
        <AppProvider>
          <Shell />
        </AppProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
