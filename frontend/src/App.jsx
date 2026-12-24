import { useState } from "react";
import Auth from "./Auth";
import Notes from "./Notes";
import SplashScreen from "./SplashScreen";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("t"));
  const [showSplash, setShowSplash] = useState(false);

  const handleLogin = (newToken) => {
    setShowSplash(true);
    setToken(newToken);

    setTimeout(() => {
      setShowSplash(false);
    }, 2000); // 1.3 seconds tak logo aur loader dikhega
  };

  const logout = () => {
    localStorage.removeItem("t");
    setToken(null);
  };

  if (!token) {
    return <Auth setToken={handleLogin} />;
  }

  if (showSplash) {
    return <SplashScreen />;
  }

  return <Notes token={token} logout={logout} />;
}
