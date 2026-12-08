import React from "react";
import { AppProvider, useApp } from "./context/AppContext.jsx";
import LoginScreen from "./pages/LoginScreen.jsx";
import Shell from "./Shell.jsx";

function Root() {
  const { currentUser } = useApp();
  return currentUser ? <Shell /> : <LoginScreen />;
}

export default function App() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  );
}
