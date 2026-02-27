import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { User } from "./types";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import { api } from "./services/api";
import { format } from "date-fns";

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
      // Daily check-in
      const today = format(new Date(), "yyyy-MM-dd");
      api.checkin(today).catch(console.error);
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  return (
    <Router>
      <div className="min-h-screen bg-[#F5F5F0] text-[#141414] font-sans">
        <Routes>
          <Route 
            path="/login" 
            element={user ? <Navigate to="/" /> : <Auth onLogin={setUser} />} 
          />
          <Route 
            path="/" 
            element={user ? <Dashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" />} 
          />
        </Routes>
      </div>
    </Router>
  );
}
