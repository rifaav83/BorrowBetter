import BorrowerHomeContent from "./components/BorrowerHomeContent";
import useBorrowerHome from "./hooks/useBorrowerHome.jsx";

function BorrowerHome({ onRoleSwitch }) {
  const borrowerHome = useBorrowerHome({ onRoleSwitch });

  return <BorrowerHomeContent {...borrowerHome} />;
}

export default BorrowerHome;
