
import { useEffect, useState } from "react";
import AdminSidebar from "./components/AdminSidebar";
import DashboardSection from "./components/DashboardSection";
import UsersSection from "./components/UsersSection";
import ItemsSection from "./components/ItemsSection";
import PaymentsSection from "./components/PaymentsSection";
import ProfileSection from "./components/ProfileSection";

function AdminHome({ onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");

  // Dashboard states
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Users states
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [userMessage, setUserMessage] = useState("");

  // Items states
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState("");
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const [itemMessage, setItemMessage] = useState("");

  // Payments states
  const [payments, setPayments] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [paymentsError, setPaymentsError] = useState("");

  // Profile states
  const [adminProfile, setAdminProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);

  // Hide profile success message after 5 seconds
  useEffect(() => {
    if (!profileMessage) return;

    const timer = setTimeout(() => {
      setProfileMessage("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [profileMessage]);

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Logout states
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Fetch dashboard statistics
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/dashboard",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load dashboard statistics"
          );
        }

        setStats(data.stats);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  // Fetch users
  useEffect(() => {
    if (activePage !== "Users") return;

    const fetchUsers = async () => {
      try {
        setUsersLoading(true);
        setUsersError("");
        setUserMessage("");

        const response = await fetch(
          "http://localhost:5000/api/admin/users",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch users");
        }

        setUsers(data.users || []);
      } catch (err) {
        setUsersError(err.message || "Unable to load users");
      } finally {
        setUsersLoading(false);
      }
    };

    fetchUsers();
  }, [activePage]);

  // Block or unblock a user
  const handleUserStatusChange = async (user) => {
    const isBlocked = user.status === "blocked";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        isBlocked ? "unblock" : "block"
      } ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(user._id);
      setUserMessage("");
      setUsersError("");

      const action = isBlocked ? "unblock" : "block";

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/${action}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update user status");
      }

      setUsers((previousUsers) =>
        previousUsers.map((currentUser) =>
          currentUser._id === user._id
            ? {
                ...currentUser,
                status: isBlocked ? "active" : "blocked",
              }
            : currentUser
        )
      );

      setUserMessage(data.message);
    } catch (err) {
      setUsersError(err.message || "Unable to update user status");
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Fetch items
  useEffect(() => {
    if (activePage !== "Items") return;

    const fetchItems = async () => {
      try {
        setItemsLoading(true);
        setItemsError("");
        setItemMessage("");

        const response = await fetch(
          "http://localhost:5000/api/admin/items",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch items");
        }

        setItems(data.items || []);
      } catch (err) {
        setItemsError(err.message || "Unable to load items");
      } finally {
        setItemsLoading(false);
      }
    };

    fetchItems();
  }, [activePage]);

  // Approve, reject or remove an item
  const handleItemAction = async (item, action) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingItemId(item._id);
      setItemMessage("");
      setItemsError("");

      const response = await fetch(
        `http://localhost:5000/api/admin/items/${item._id}/${action}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Unable to ${action} item`);
      }

      setItems((previousItems) =>
        previousItems.map((currentItem) =>
          currentItem._id === item._id
            ? {
                ...currentItem,
                status:
                  action === "approve"
                    ? "approved"
                    : action === "reject"
                    ? "rejected"
                    : "removed",
                isAvailable:
                  action === "remove"
                    ? false
                    : currentItem.isAvailable,
              }
            : currentItem
        )
      );

      setItemMessage(data.message || `Item ${action}d successfully`);
    } catch (err) {
      setItemsError(err.message || `Unable to ${action} item`);
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Fetch payments
  useEffect(() => {
    if (activePage !== "Payments & Revenue") return;

    const fetchPayments = async () => {
      try {
        setPaymentsLoading(true);
        setPaymentsError("");

        const response = await fetch(
          "http://localhost:5000/api/admin/payments",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch payments");
        }

        setPayments(data.payments || []);
        setPaymentSummary(data.summary || null);
      } catch (err) {
        setPaymentsError(err.message || "Unable to load payments");
      } finally {
        setPaymentsLoading(false);
      }
    };

    fetchPayments();
  }, [activePage]);

  // Fetch admin profile
  useEffect(() => {
    if (activePage !== "My Profile") return;

    const fetchAdminProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError("");
        setProfileMessage("");

        const response = await fetch(
          "http://localhost:5000/api/profile/me",
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load admin profile");
        }

        const user = data.user || data.profile || data;

        setAdminProfile(user);
        setEditName(user.name || "");
        setEditEmail(user.email || "");
      } catch (err) {
        setProfileError(err.message || "Unable to load profile");
      } finally {
        setProfileLoading(false);
      }
    };

    fetchAdminProfile();
  }, [activePage]);

  // Save profile changes
  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    if (!editName.trim() || !editEmail.trim()) {
      setProfileError("Please enter both your name and email.");
      return;
    }

    try {
      setProfileSaving(true);

      const response = await fetch(
        "http://localhost:5000/api/profile/me",
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: editName.trim(),
            email: editEmail.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile");
      }

      const updatedUser = data.user || {
        ...adminProfile,
        name: editName.trim(),
        email: editEmail.trim(),
      };

      setAdminProfile((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      setEditName(updatedUser.name || "");
      setEditEmail(updatedUser.email || "");
      setProfileMessage(data.message || "Profile updated successfully.");
    } catch (err) {
      setProfileError(err.message || "Unable to update profile");
    } finally {
      setProfileSaving(false);
    }
  };

  // Change password
  const handleChangePassword = async (event) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/change-password",
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to change password");
      }

      setPasswordMessage(data.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setPasswordError(err.message || "Unable to change password");
    } finally {
      setPasswordLoading(false);
    }
  };

  // Logout admin
  const handleAdminLogout = async () => {
    const confirmed = window.confirm("Are you sure you want to log out?");

    if (!confirmed) return;

    try {
      setLogoutLoading(true);
      setLogoutError("");

      const response = await fetch(
        "http://localhost:5000/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to log out");
      }

      if (onLogout) {
        onLogout();
      }
    } catch (err) {
      setLogoutError(err.message || "Unable to log out");
    } finally {
      setLogoutLoading(false);
    }
  };

  // Currency formatter
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  // Date formatter
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Dashboard cards
  const dashboardCards = stats
    ? [
        { title: "Total Users", value: stats.totalUsers, icon: "U" },
        { title: "Total Borrowers", value: stats.totalBorrowers, icon: "B" },
        { title: "Total Lenders", value: stats.totalLenders, icon: "L" },
        { title: "Total Items", value: stats.totalItems, icon: "I" },
        { title: "Total Bookings", value: stats.totalBookings, icon: "Bk" },
        {
          title: "Platform Revenue (5%)",
          value: formatCurrency(stats.platformRevenue),
          icon: "₹",
        },
      ]
    : [];

  return (
    <div className="flex h-screen min-h-0 overflow-hidden bg-[#f8f8fc]">
      <AdminSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="min-w-0 min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-4 sm:p-5 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-[#191a3c] sm:text-3xl">
            {activePage}
          </h1>

          <p className="mt-2 text-sm text-[#7d7e9e] sm:text-[15px]">
            Welcome to your BorrowBetter admin workspace.
          </p>
        </div>

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <DashboardSection
            loading={loading}
            error={error}
            stats={stats}
            dashboardCards={dashboardCards}
            formatCurrency={formatCurrency}
          />
        )}

        {/* Users Management */}
        {activePage === "Users" && (
          <UsersSection
            users={users}
            usersLoading={usersLoading}
            usersError={usersError}
            userMessage={userMessage}
            updatingUserId={updatingUserId}
            handleUserStatusChange={handleUserStatusChange}
          />
        )}

        {/* Items Management */}
        {activePage === "Items" && (
          <ItemsSection
            items={items}
            itemsLoading={itemsLoading}
            itemsError={itemsError}
            itemMessage={itemMessage}
            updatingItemId={updatingItemId}
            formatCurrency={formatCurrency}
            handleItemAction={handleItemAction}
          />
        )}

        {/* Payments & Revenue */}
        {activePage === "Payments & Revenue" && (
          <PaymentsSection
            payments={payments}
            paymentSummary={paymentSummary}
            paymentsLoading={paymentsLoading}
            paymentsError={paymentsError}
            formatCurrency={formatCurrency}
            formatDate={formatDate}
          />
        )}

        {/* Admin Profile */}
        {activePage === "My Profile" && (
          <ProfileSection
            adminProfile={adminProfile}
            profileLoading={profileLoading}
            profileMessage={profileMessage}
            profileError={profileError}
            editName={editName}
            setEditName={setEditName}
            editEmail={editEmail}
            setEditEmail={setEditEmail}
            profileSaving={profileSaving}
            handleSaveProfile={handleSaveProfile}
            currentPassword={currentPassword}
            setCurrentPassword={setCurrentPassword}
            newPassword={newPassword}
            setNewPassword={setNewPassword}
            confirmNewPassword={confirmNewPassword}
            setConfirmNewPassword={setConfirmNewPassword}
            passwordMessage={passwordMessage}
            passwordError={passwordError}
            passwordLoading={passwordLoading}
            handleChangePassword={handleChangePassword}
            logoutLoading={logoutLoading}
            logoutError={logoutError}
            handleAdminLogout={handleAdminLogout}
          />
        )}
      </main>
    </div>
  );
}

export default AdminHome;
