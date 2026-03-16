// ============================================
// App.js - Root Component
// Shows Auth page if not logged in, Dashboard if logged in
// ============================================

import { useSelector } from "react-redux";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import "./App.css";

function App() {
  // Get user from Redux state
  const { user } = useSelector((state) => state.auth);

  // If user is logged in, show Dashboard; otherwise show Auth page
  return (
    <div>
      {user ? <Dashboard /> : <AuthPage />}
    </div>
  );
}

export default App;
