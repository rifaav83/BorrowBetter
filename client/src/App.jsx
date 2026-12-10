
import { useState } from "react";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import LenderHome from "./pages/lender/LenderHome";
import BorrowerHome from "./pages/borrower/BorrowerHome";

function App() {
  const [currentPage, setCurrentPage] = useState("signup");

  const handleAuthSuccess = (user) => {
    const startingRole = user.roles?.[0] || "borrower";

    if (startingRole === "lender") {
      setCurrentPage("lender");
    } else {
      setCurrentPage("borrower");
    }
  };

  if (currentPage === "lender") {
    return <LenderHome />;
  }

  if (currentPage === "borrower") {
    return <BorrowerHome />;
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



