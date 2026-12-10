
import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";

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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const dashboardCards = stats
    ? [
        { title: "Total Users", value: stats.totalUsers, icon: "♙" },
        { title: "Total Borrowers", value: stats.totalBorrowers, icon: "♧" },
        { title: "Total Lenders", value: stats.totalLenders, icon: "♙" },
        { title: "Total Items", value: stats.totalItems, icon: "▤" },
        { title: "Total Bookings", value: stats.totalBookings, icon: "▣" },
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
          <>
            {loading && (
              <div className="rounded-2xl border border-[#e9e7f2] bg-white p-8 text-[#7d7e9e]">
                Loading dashboard statistics...
              </div>
            )}

            {!loading && error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <p className="font-semibold text-red-600">{error}</p>
              </div>
            )}

            {!loading && !error && stats && (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {dashboardCards.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-[#e9e7f2] bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-[#7d7e9e]">
                          {card.title}
                        </p>

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f0ebff] text-xl font-bold text-[#8064d8]">
                          {card.icon}
                        </div>
                      </div>

                      <h2 className="mt-5 break-words text-2xl font-extrabold text-[#191a3c]">
                        {card.value}
                      </h2>
                    </div>
                  ))}
                </div>

                <div className="mt-7 rounded-2xl border border-[#e9e7f2] bg-white p-5 sm:p-6">
                  <h2 className="text-xl font-bold text-[#191a3c]">
                    Revenue Breakdown
                  </h2>

                  <p className="mt-1 text-sm text-[#7d7e9e]">
                    Based on successfully paid bookings.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                    <div className="rounded-xl bg-[#f8f6ff] p-5">
                      <p className="text-sm text-[#7d7e9e]">
                        Total Rental Revenue
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#191a3c]">
                        {formatCurrency(stats.totalRevenue)}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-[#f8f6ff] p-5">
                      <p className="text-sm text-[#7d7e9e]">
                        Platform Commission (5%)
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#8064d8]">
                        {formatCurrency(stats.platformRevenue)}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-[#f8f6ff] p-5">
                      <p className="text-sm text-[#7d7e9e]">
                        Lender Earnings (95%)
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#191a3c]">
                        {formatCurrency(stats.lenderEarnings)}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-5 text-xs text-[#9696aa]">
                    Note: Platform commission and lender earnings are demo
                    calculations. They do not represent actual lender payouts.
                  </p>
                </div>
              </>
            )}
          </>
        )}

        {/* Users Management */}
        {activePage === "Users" && (
          <div className="rounded-2xl border border-[#e9e7f2] bg-white p-4 sm:p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#191a3c]">All Users</h2>
              <p className="mt-1 text-sm text-[#7d7e9e]">
                View and manage registered BorrowBetter users.
              </p>
            </div>

            {userMessage && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                {userMessage}
              </div>
            )}

            {usersError && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                {usersError}
              </div>
            )}

            {usersLoading ? (
              <p className="py-8 text-center text-[#7d7e9e]">
                Loading users...
              </p>
            ) : users.length === 0 && !usersError ? (
              <p className="py-8 text-center text-[#7d7e9e]">
                No users found.
              </p>
            ) : (
              !usersLoading && (
                <div className="max-h-[500px] overflow-x-auto overflow-y-auto overscroll-contain">
                  <table className="w-full min-w-[650px] text-left">
                    <thead className="sticky top-0 z-10 bg-white">
                      <tr className="border-b border-[#eeeaf5] text-sm text-[#7d7e9e]">
                        <th className="px-4 py-4 font-semibold">Name</th>
                        <th className="px-4 py-4 font-semibold">Email</th>
                        <th className="px-4 py-4 font-semibold">Roles</th>
                        <th className="px-4 py-4 font-semibold">Status</th>
                        <th className="px-4 py-4 font-semibold">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user._id}
                          className="border-b border-[#f0edf6] last:border-0"
                        >
                          <td className="px-4 py-4 font-semibold text-[#25213d]">
                            {user.name}
                          </td>

                          <td className="px-4 py-4 text-sm text-[#7d7e9e]">
                            {user.email}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              {(user.roles || []).map((role) => (
                                <span
                                  key={role}
                                  className="rounded-full bg-[#f0ebff] px-3 py-1 text-xs font-semibold capitalize text-[#8064d8]"
                                >
                                  {role}
                                </span>
                              ))}
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                user.status === "blocked"
                                  ? "bg-red-100 text-red-600"
                                  : "bg-green-100 text-green-700"
                              }`}
                            >
                              {user.status || "active"}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <button
                              onClick={() => handleUserStatusChange(user)}
                              disabled={updatingUserId === user._id}
                              className={`rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                user.status === "blocked"
                                  ? "bg-green-100 text-green-700 hover:bg-green-200"
                                  : "bg-red-100 text-red-600 hover:bg-red-200"
                              }`}
                            >
                              {updatingUserId === user._id
                                ? "Please wait..."
                                : user.status === "blocked"
                                ? "Unblock"
                                : "Block"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            <div className="mt-5 text-sm text-[#9696aa]">
              Total registered users: {users.length}
            </div>
          </div>
        )}

        {/* Items Management */}
        {activePage === "Items" && (
          <div className="rounded-2xl border border-[#e9e7f2] bg-white p-4 sm:p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#191a3c]">All Items</h2>
              <p className="mt-1 text-sm text-[#7d7e9e]">
                Review and manage items listed by lenders.
              </p>
            </div>

            {itemMessage && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                {itemMessage}
              </div>
            )}

            {itemsError && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                {itemsError}
              </div>
            )}

            {itemsLoading ? (
              <p className="py-8 text-center text-[#7d7e9e]">
                Loading items...
              </p>
            ) : items.length === 0 && !itemsError ? (
              <p className="py-8 text-center text-[#7d7e9e]">
                No items found.
              </p>
            ) : (
              !itemsLoading && (
                <div className="max-h-[600px] overflow-x-auto overflow-y-auto overscroll-contain">
                  <table className="w-full min-w-[950px] text-left">
                    <thead className="sticky top-0 z-10 bg-white">
                      <tr className="border-b border-[#eeeaf5] text-sm text-[#7d7e9e]">
                        <th className="px-4 py-4 font-semibold">Item</th>
                        <th className="px-4 py-4 font-semibold">Lender</th>
                        <th className="px-4 py-4 font-semibold">Category</th>
                        <th className="px-4 py-4 font-semibold">Price / Day</th>
                        <th className="px-4 py-4 font-semibold">Status</th>
                        <th className="px-4 py-4 font-semibold">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {items.map((item) => (
                        <tr
                          key={item._id}
                          className="border-b border-[#f0edf6] last:border-0"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              {item.images?.[0] ? (
                                <img
                                  src={item.images[0]}
                                  alt={item.title}
                                  className="h-14 w-14 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#f0ebff] text-xl text-[#8064d8]">
                                  ▤
                                </div>
                              )}

                              <div>
                                <p className="font-semibold text-[#25213d]">
                                  {item.title}
                                </p>
                                <p className="mt-1 text-xs text-[#9696aa]">
                                  {item.location || "Location not provided"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <p className="font-medium text-[#25213d]">
                              {item.lender?.name || "Unknown"}
                            </p>
                            <p className="mt-1 text-xs text-[#9696aa]">
                              {item.lender?.email || ""}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-sm text-[#7d7e9e]">
                            {item.category?.name || "—"}
                          </td>

                          <td className="px-4 py-4 text-sm font-semibold text-[#25213d]">
                            {formatCurrency(item.pricePerDay)}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                item.status === "approved"
                                  ? "bg-green-100 text-green-700"
                                  : item.status === "pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : item.status === "rejected"
                                  ? "bg-red-100 text-red-600"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            {updatingItemId === item._id ? (
                              <span className="text-xs text-[#7d7e9e]">
                                Please wait...
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                {item.status === "pending" && (
                                  <>
                                    <button
                                      onClick={() =>
                                        handleItemAction(item, "approve")
                                      }
                                      className="rounded-lg bg-green-100 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-200"
                                    >
                                      Approve
                                    </button>

                                    <button
                                      onClick={() =>
                                        handleItemAction(item, "reject")
                                      }
                                      className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-200"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}

                                {item.status === "approved" && (
                                  <button
                                    onClick={() =>
                                      handleItemAction(item, "remove")
                                    }
                                    className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-200"
                                  >
                                    Remove
                                  </button>
                                )}

                                {item.status !== "pending" &&
                                  item.status !== "approved" && (
                                    <span className="text-xs text-[#9696aa]">
                                      No actions
                                    </span>
                                  )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            <div className="mt-5 text-sm text-[#9696aa]">
              Total listed items: {items.length}
            </div>
          </div>
        )}

        {/* Payments & Revenue */}
        {activePage === "Payments & Revenue" && (
          <div className="space-y-6">
            {paymentsError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                {paymentsError}
              </div>
            )}

            {paymentsLoading ? (
              <div className="rounded-2xl border border-[#e9e7f2] bg-white p-8 text-center text-[#7d7e9e]">
                Loading payment details...
              </div>
            ) : !paymentsError ? (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      title: "Successful Payments",
                      value: paymentSummary?.totalPayments ?? 0,
                      icon: "✓",
                    },
                    {
                      title: "Total Rental Revenue",
                      value: formatCurrency(paymentSummary?.totalRevenue),
                      icon: "₹",
                    },
                    {
                      title: "Platform Revenue (5%)",
                      value: formatCurrency(paymentSummary?.platformRevenue),
                      icon: "↗",
                    },
                    {
                      title: "Lender Earnings (95%)",
                      value: formatCurrency(paymentSummary?.lenderEarnings),
                      icon: "♙",
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-[#e9e7f2] bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-[#7d7e9e]">
                          {card.title}
                        </p>

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0ebff] text-lg font-bold text-[#8064d8]">
                          {card.icon}
                        </div>
                      </div>

                      <h3 className="mt-4 break-words text-xl font-extrabold text-[#191a3c]">
                        {card.value}
                      </h3>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#e9e7f2] bg-white p-4 sm:p-6">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-[#191a3c]">
                      Payment History
                    </h2>
                    <p className="mt-1 text-sm text-[#7d7e9e]">
                      All successfully paid BorrowBetter bookings.
                    </p>
                  </div>

                  {payments.length === 0 ? (
                    <p className="py-10 text-center text-[#7d7e9e]">
                      No successful payments found yet.
                    </p>
                  ) : (
                    <div className="max-h-[600px] overflow-x-auto overflow-y-auto overscroll-contain">
                      <table className="w-full min-w-[1000px] text-left">
                        <thead className="sticky top-0 z-10 bg-white">
                          <tr className="border-b border-[#eeeaf5] text-sm text-[#7d7e9e]">
                            <th className="px-4 py-4 font-semibold">Item</th>
                            <th className="px-4 py-4 font-semibold">Borrower</th>
                            <th className="px-4 py-4 font-semibold">Lender</th>
                            <th className="px-4 py-4 font-semibold">Amount</th>
                            <th className="px-4 py-4 font-semibold">Order ID</th>
                            <th className="px-4 py-4 font-semibold">Last Updated</th>
                            <th className="px-4 py-4 font-semibold">Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {payments.map((payment) => (
                            <tr
                              key={payment._id}
                              className="border-b border-[#f0edf6] last:border-0"
                            >
                              <td className="px-4 py-4">
                                <div className="flex items-center gap-3">
                                  {payment.item?.images?.[0] ? (
                                    <img
                                      src={payment.item.images[0]}
                                      alt={payment.item.title || "Item"}
                                      className="h-12 w-12 rounded-lg object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f0ebff] text-[#8064d8]">
                                      ▤
                                    </div>
                                  )}

                                  <span className="font-semibold text-[#25213d]">
                                    {payment.item?.title || "Item unavailable"}
                                  </span>
                                </div>
                              </td>

                              <td className="px-4 py-4">
                                <p className="font-medium text-[#25213d]">
                                  {payment.borrower?.name || "Unknown"}
                                </p>
                                <p className="mt-1 text-xs text-[#9696aa]">
                                  {payment.borrower?.email || ""}
                                </p>
                              </td>

                              <td className="px-4 py-4">
                                <p className="font-medium text-[#25213d]">
                                  {payment.lender?.name || "Unknown"}
                                </p>
                                <p className="mt-1 text-xs text-[#9696aa]">
                                  {payment.lender?.email || ""}
                                </p>
                              </td>

                              <td className="px-4 py-4 font-semibold text-[#25213d]">
                                {formatCurrency(payment.totalAmount)}
                              </td>

                              <td className="px-4 py-4 text-xs text-[#7d7e9e]">
                                {payment.cashfreeOrderId || "—"}
                              </td>

                              <td className="px-4 py-4 text-sm text-[#7d7e9e]">
                                {formatDate(payment.updatedAt)}
                              </td>

                              <td className="px-4 py-4">
                                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                  Paid
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="mt-5 text-sm text-[#9696aa]">
                    Total successful payments: {payments.length}
                  </div>
                </div>

                <div className="rounded-xl border border-[#e9e7f2] bg-[#f8f6ff] p-5">
                  <h3 className="font-semibold text-[#191a3c]">
                    Revenue calculation
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#7d7e9e]">
                    BorrowBetter calculates a 5% platform commission and
                    95% lender earnings from successful rental payments.
                    These are demo calculations only. Actual lender payouts
                    and split settlements have not been implemented.
                  </p>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* Admin Profile */}
        {activePage === "My Profile" && (
          <div className="max-w-3xl space-y-6">
            {/* Editable profile information */}
            <div className="rounded-2xl border border-[#e9e7f2] bg-white p-5 sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#191a3c]">
                  Admin Information
                </h2>

                <p className="mt-1 text-sm text-[#7d7e9e]">
                  View and update your personal details.
                </p>
              </div>

              {profileLoading && (
                <p className="py-6 text-center text-[#7d7e9e]">
                  Loading profile...
                </p>
              )}

              {profileError && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  {profileError}
                </div>
              )}

              {profileMessage && (
                <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                  {profileMessage}
                </div>
              )}

              {!profileLoading && adminProfile && (
                <>
                  <div className="mb-7 flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#f0ebff] text-2xl font-bold text-[#8064d8]">
                      {editName?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-bold text-[#191a3c]">
                        {adminProfile.name || "Admin"}
                      </h3>
                      <p className="text-sm text-[#7d7e9e]">
                        BorrowBetter Administrator
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#25213d]">
                        Full Name
                      </label>

                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                        minLength={2}
                        className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#25213d]">
                        Email Address
                      </label>

                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="Enter your email address"
                        required
                        className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="w-full rounded-xl bg-[#8064d8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6e53c3] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {profileSaving ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </form>
                </>
              )}
            </div>

            {/* Change password */}
            <div className="rounded-2xl border border-[#e9e7f2] bg-white p-5 sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#191a3c]">
                  Change Password
                </h2>

                <p className="mt-1 text-sm text-[#7d7e9e]">
                  Update your account password securely.
                </p>
              </div>

              {passwordMessage && (
                <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                  {passwordMessage}
                </div>
              )}

              {passwordError && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#25213d]">
                    Current Password
                  </label>

                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#25213d]">
                    New Password
                  </label>

                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
                  />

                  <p className="mt-2 text-xs text-[#9696aa]">
                    Password must contain at least 8 characters.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#25213d]">
                    Confirm New Password
                  </label>

                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    required
                    className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full rounded-xl bg-[#8064d8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6e53c3] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {passwordLoading ? "Updating..." : "Change Password"}
                </button>
              </form>
            </div>

            {/* Logout */}
            <div className="rounded-2xl border border-red-100 bg-white p-5 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-[#191a3c]">
                    Logout
                  </h2>

                  <p className="mt-1 text-sm text-[#7d7e9e]">
                    Sign out of your BorrowBetter admin account.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAdminLogout}
                  disabled={logoutLoading}
                  className="w-full rounded-xl bg-red-50 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {logoutLoading ? "Logging out..." : "Logout"}
                </button>
              </div>

              {logoutError && (
                <p className="mt-4 text-sm font-medium text-red-600">
                  {logoutError}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Other sections */}
        {activePage !== "Dashboard" &&
          activePage !== "Users" &&
          activePage !== "Items" &&
          activePage !== "Payments & Revenue" &&
          activePage !== "My Profile" && (
            <div className="rounded-2xl border border-[#e9e7f2] bg-white p-8">
              <h2 className="text-lg font-bold text-[#25213d]">
                {activePage}
              </h2>

              <p className="mt-2 text-[#7d7e9e]">
                This section will be added next.
              </p>
            </div>
          )}
      </main>
    </div>
  );
}

export default AdminHome;
