
import { useState } from "react";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import LenderHome from "./pages/lender/LenderHome";
import BorrowerHome from "./pages/borrower/BorrowerHome";
import AdminHome from "./pages/admin/AdminHome";

function App() {
  const [currentPage, setCurrentPage] = useState("signup");

  // Handle successful signup or login
  const handleAuthSuccess = (user) => {
    const roles = user.roles || [];

    if (roles.includes("admin")) {
      setCurrentPage("admin");
    } else if (user.activeRole === "lender") {
      setCurrentPage("lender");
    } else if (user.activeRole === "borrower") {
      setCurrentPage("borrower");
    } else if (roles.includes("lender")) {
      // Fallback for older accounts without activeRole
      setCurrentPage("lender");
    } else {
      setCurrentPage("borrower");
    }
  };

  // Handle role switching from My Profile
  const handleRoleSwitch = (role) => {
    if (role === "borrower" || role === "lender") {
      setCurrentPage(role);
    }
  };

  const handleLogout = () => {
    setCurrentPage("login");
  };

  if (currentPage === "admin") {
    return <AdminHome onLogout={handleLogout} />;
  }

  if (currentPage === "lender") {
    return <LenderHome onRoleSwitch={handleRoleSwitch} />;
  }

  if (currentPage === "borrower") {
    return <BorrowerHome onRoleSwitch={handleRoleSwitch} />;
  }

  return currentPage === "signup" ? (
    <Signup
      onShowLogin={() => setCurrentPage("login")}
      onSignupSuccess={handleAuthSuccess}
    />
  ) : (
    <Login
      onShowSignup={() => setCurrentPage("signup")}
      onLoginSuccess={handleAuthSuccess}
    />
  );
}

export default App;   



