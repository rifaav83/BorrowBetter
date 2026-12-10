
import { useEffect, useState } from "react";
import LenderSidebar from "../../components/lender/LenderSidebar";
import AddItem from "./AddItem";
import BookingRequests from "./BookingRequests";
import Messages from "../../components/Messages";

function LenderHome({ onRoleSwitch }) {
  const [activePage, setActivePage] = useState("My Items");

  const [items, setItems] = useState([]);
  const [activeImageIndexes, setActiveImageIndexes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Item reviews (per item)
  const [expandedReviewItemId, setExpandedReviewItemId] = useState(null);
  const [itemReviewsById, setItemReviewsById] = useState({});
  const [itemReviewsLoadingById, setItemReviewsLoadingById] = useState({});
  const [itemReviewsErrorById, setItemReviewsErrorById] = useState({});

  // My Profile states
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");

  // Role switching state
  const [switchingRole, setSwitchingRole] = useState(false);

  // Change Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Fetch the logged-in lender's items
  useEffect(() => {
    const fetchMyItems = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/items/my-items",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch your items");
        }

        setItems(data.items || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyItems();
  }, []);

  // Fetch profile when My Profile is opened
  useEffect(() => {
    if (activePage !== "My profile") return;

    const fetchProfile = async () => {
      setProfileLoading(true);
      setProfileError("");
      setProfileMessage("");
      setPasswordError("");
      setPasswordMessage("");

      try {
        const response = await fetch(
          "http://localhost:5000/api/profile/me",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch profile");
        }

        setProfile(data.user);
        setProfileName(data.user.name || "");
        setProfileEmail(data.user.email || "");
      } catch (error) {
        setProfileError(error.message);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchProfile();
  }, [activePage]);

  // Switch to Borrower role
  const handleRoleSwitch = async () => {
    setProfileError("");
    setProfileMessage("");

    try {
      setSwitchingRole(true);

      const response = await fetch(
        "http://localhost:5000/api/profile/role",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            role: "borrower",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to switch role");
      }

      setProfile(data.user);

      // Open the Borrower dashboard
      if (onRoleSwitch) {
        onRoleSwitch(data.user.activeRole);
      }
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSwitchingRole(false);
    }
  };

  // Update profile
  const handleProfileUpdate = async (event) => {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    if (!profileName.trim() || !profileEmail.trim()) {
      setProfileError("Please enter your name and email address.");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await fetch(
        "http://localhost:5000/api/profile/me",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            name: profileName,
            email: profileEmail,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      setProfile((previousProfile) => ({
        ...previousProfile,
        ...data.user,
      }));

      setProfileName(data.user.name || profileName);
      setProfileEmail(data.user.email || profileEmail);
      setProfileMessage("Your profile has been updated successfully.");
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  // Change password
  const handlePasswordChange = async (event) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/change-password",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to change password");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage(
        data.message || "Your password has been changed successfully."
      );
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setChangingPassword(false);
    }
  };

  const formatReviewDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const fetchItemReviews = async (itemId) => {
    try {
      setItemReviewsLoadingById((prev) => ({ ...prev, [itemId]: true }));
      setItemReviewsErrorById((prev) => ({ ...prev, [itemId]: "" }));

      const response = await fetch(
        `http://localhost:5000/api/reviews/item/${itemId}`,
        { method: "GET", credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load item reviews.");
      }

      setItemReviewsById((prev) => ({
        ...prev,
        [itemId]: data.reviews || [],
      }));
    } catch (error) {
      setItemReviewsErrorById((prev) => ({
        ...prev,
        [itemId]: error.message || "Unable to load item reviews.",
      }));
      setItemReviewsById((prev) => ({ ...prev, [itemId]: [] }));
    } finally {
      setItemReviewsLoadingById((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  const handleToggleItemReviews = async (itemId) => {
    if (expandedReviewItemId === itemId) {
      setExpandedReviewItemId(null);
      return;
    }

    setExpandedReviewItemId(itemId);

    if (!itemReviewsById[itemId] && !itemReviewsLoadingById[itemId]) {
      await fetchItemReviews(itemId);
    }
  };

  // Navigate to Add an item section
  const handleAddItem = () => {
    setActivePage("Add an item");
  };

  // Show the next image
  const handleNextImage = (itemId, totalImages) => {
    setActiveImageIndexes((prevIndexes) => {
      const currentIndex = prevIndexes[itemId] || 0;

      return {
        ...prevIndexes,
        [itemId]: Math.min(currentIndex + 1, totalImages - 1),
      };
    });
  };

  // Show the previous image
  const handlePreviousImage = (itemId, totalImages) => {
    setActiveImageIndexes((prevIndexes) => {
      const currentIndex = prevIndexes[itemId] || 0;

      return {
        ...prevIndexes,
        [itemId]: Math.max(currentIndex - 1, 0),
      };
    });
  };

  return (
    <div className="flex h-screen min-h-0 overflow-hidden bg-[#f7f6fc]">

      {/* Left Sidebar */}
      <LenderSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main Content */}
      <main className="h-screen min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain px-8 py-10 md:px-12">

        {activePage === "My Items" ? (
          <>
            {/* Page Heading */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
              <div>
                <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                  LENDER WORKSPACE
                </p>

                <h1 className="text-4xl font-extrabold tracking-tight text-[#25213d]">
                  My Items
                </h1>

                <p className="mt-3 text-lg text-[#85829d]">
                  Manage all your listings independently.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddItem}
                className="rounded-2xl bg-[#6854cb] px-7 py-4 font-bold text-white shadow-lg shadow-[#6854cb]/10 transition hover:bg-[#5843bb]"
              >
                + Add an item
              </button>
            </div>

            {/* Items Display Section */}
            {loading ? (
              <div className="flex min-h-[330px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                <p className="text-lg font-semibold text-[#85829d]">
                  Loading your items...
                </p>
              </div>
            ) : error ? (
              <div className="flex min-h-[330px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6">
                <p className="text-center font-semibold text-red-500">
                  {error}
                </p>
              </div>
            ) : items.length === 0 ? (
              <div className="flex min-h-[330px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6 py-12 text-center">
                <div className="mb-5 text-5xl text-[#85829d]">
                  ▤
                </div>

                <h2 className="text-xl font-bold text-[#77758e]">
                  No items listed yet
                </h2>

                <p className="mt-5 text-base leading-relaxed text-[#85829d] md:text-lg">
                  Upload photos, set your price and location to get started.
                </p>

                <button
                  type="button"
                  onClick={handleAddItem}
                  className="mt-5 rounded-2xl bg-[#6854cb] px-6 py-4 font-bold text-white shadow-lg shadow-[#6854cb]/10 transition hover:bg-[#5843bb]"
                >
                  Create your first listing
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => {
                  const totalImages = item.images?.length || 0;
                  const activeIndex = activeImageIndexes[item._id] || 0;

                  const mapUrl =
                    item.latitude != null && item.longitude != null
                      ? `https://www.google.com/maps?q=${item.latitude},${item.longitude}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location || "")}`;

                  return (
                    <div
                      key={item._id}
                      className="overflow-hidden rounded-3xl border border-[#e9e6f3] bg-white shadow-sm"
                    >
                      {/* Item Image Carousel */}
                      <div className="relative flex h-48 items-center justify-center bg-[#f0ecff]">
                        {totalImages > 0 ? (
                          <>
                            <img
                              src={item.images[activeIndex]}
                              alt={`${item.title} - Image ${activeIndex + 1}`}
                              className="h-full w-full object-cover"
                            />

                            {totalImages > 1 && (
                              <>
                                {activeIndex > 0 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handlePreviousImage(item._id, totalImages)
                                    }
                                    aria-label="Previous image"
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-3xl font-bold text-black transition hover:scale-125"
                                  >
                                    ‹
                                  </button>
                                )}

                                {activeIndex < totalImages - 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleNextImage(item._id, totalImages)
                                    }
                                    aria-label="Next image"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-3xl font-bold text-black transition hover:scale-125"
                                  >
                                    ›
                                  </button>
                                )}

                                <div className="absolute bottom-3 right-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">
                                  {activeIndex + 1} / {totalImages}
                                </div>
                              </>
                            )}
                          </>
                        ) : (
                          <span className="text-5xl text-[#85829d]">
                            ▤
                          </span>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="p-5">
                        <h2 className="text-xl font-bold text-[#25213d]">
                          {item.title}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <p className="text-sm text-[#85829d]">
                            <span className="mr-1">📍</span>
                            {item.location}
                          </p>

                          <a
                            href={mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-[#6954d1] transition hover:text-[#5843bb] hover:underline"
                          >
                            View on Map ↗
                          </a>
                        </div>

                        <p className="mt-4 font-bold text-[#6954d1]">
                          ₹{item.pricePerDay} / day
                        </p>

                        <div className="mt-5 border-t border-[#e9e6f3] pt-4">
                          <button
                            type="button"
                            onClick={() => handleToggleItemReviews(item._id)}
                            className="text-sm font-bold text-[#6954d1] transition hover:text-[#5843bb] hover:underline"
                          >
                            {expandedReviewItemId === item._id
                              ? "Hide reviews"
                              : "View reviews"}
                          </button>

                          {expandedReviewItemId === item._id && (
                            <div className="mt-4">
                              {itemReviewsLoadingById[item._id] ? (
                                <p className="text-sm font-semibold text-[#85829d]">
                                  Loading reviews...
                                </p>
                              ) : itemReviewsErrorById[item._id] ? (
                                <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                                  {itemReviewsErrorById[item._id]}
                                </p>
                              ) : (itemReviewsById[item._id] || []).length === 0 ? (
                                <p className="text-sm text-[#85829d]">
                                  No reviews yet for this item.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  {(itemReviewsById[item._id] || []).map((review) => (
                                    <div
                                      key={review._id}
                                      className="rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-4"
                                    >
                                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                          <p className="text-sm font-bold text-[#25213d]">
                                            {review.borrower?.name || "Borrower"}
                                          </p>
                                          <p className="mt-1 text-xs text-[#85829d]">
                                            {formatReviewDate(review.createdAt)}
                                          </p>
                                        </div>
                                        <p className="text-sm font-semibold text-[#6954d1]">
                                          {review.rating}/5
                                        </p>
                                      </div>
                                      <p className="mt-3 text-sm leading-relaxed text-[#55506f]">
                                        {review.comment}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : activePage === "Add an item" ? (
          <AddItem />

        ) : activePage === "Booking requests" ? (
          <BookingRequests />

        ) : activePage === "Messages" ? (
          <Messages currentRole="lender" />

        ) : activePage === "Delivery management" ? (

          /* Delivery Management */
          <div>
            <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
              LENDER WORKSPACE
            </p>

            <h1 className="text-3xl font-extrabold text-[#25213d]">
              Delivery management
            </h1>

            <div className="mb-7 mt-3">
              <h2 className="text-2xl font-bold text-[#25213d]">
                Delivery suggestions
              </h2>

              <p className="mt-2 text-[#85829d]">
                Explore external services to arrange delivery independently.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

              {/* Shiprocket */}
              <a
                href="https://www.shiprocket.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[116px] items-center gap-5 rounded-3xl border border-[#e9e6f3] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-[70px] w-[70px] shrink-0 items-center justify-center rounded-2xl bg-[#fff1e7] text-3xl font-extrabold text-[#ed7435]">
                  S
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#25213d]">
                    Shiprocket ↗
                  </h3>

                  <p className="mt-1 text-sm text-[#85829d]">
                    Courier shipping options
                  </p>
                </div>
              </a>

              {/* Porter */}
              <a
                href="https://porter.in/services"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[116px] items-center gap-5 rounded-3xl border border-[#e9e6f3] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-[70px] w-[70px] shrink-0 items-center justify-center rounded-2xl bg-[#e9f8ec] text-3xl font-extrabold text-[#198653]">
                  P
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#25213d]">
                    Porter ↗
                  </h3>

                  <p className="mt-1 text-sm text-[#85829d]">
                    Local goods transport
                  </p>
                </div>
              </a>

              {/* Self Pickup */}
              <div className="flex min-h-[116px] items-center gap-5 rounded-3xl border border-[#e9e6f3] bg-white p-5 shadow-sm">
                <div className="flex h-[70px] w-[70px] shrink-0 items-center justify-center rounded-2xl bg-[#f0edff] text-3xl">
                  🤝
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#25213d]">
                    Self-pickup
                  </h3>

                  <p className="mt-1 text-sm text-[#85829d]">
                    Arrange directly
                  </p>
                </div>
              </div>

            </div>
          </div>

        ) : activePage === "My profile" ? (

          /* My Profile */
          <div className="mx-auto max-w-4xl">
            <div className="mb-8">
              <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                LENDER WORKSPACE
              </p>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#25213d]">
                My profile
              </h1>

              <p className="mt-3 text-lg text-[#85829d]">
                Manage your personal information and account security.
              </p>
            </div>

            {profileLoading ? (
              <div className="flex min-h-[250px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                <p className="font-semibold text-[#85829d]">
                  Loading your profile...
                </p>
              </div>
            ) : profileError && !profile ? (
              <div className="rounded-3xl border border-red-200 bg-white p-6">
                <p className="font-semibold text-red-500">
                  {profileError}
                </p>
              </div>
            ) : profile ? (
              <div className="space-y-7">

                {/* Profile Information */}
                <section className="rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
                  <div className="mb-7 flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9279ed] to-[#6552c9] text-3xl font-extrabold text-white">
                      {profile.name?.charAt(0)?.toUpperCase() || "L"}
                    </div>

                    <div>
                      <h2 className="text-2xl font-extrabold text-[#25213d]">
                        Personal information
                      </h2>
                      <p className="mt-1 text-sm text-[#85829d]">
                        Your BorrowBetter account details
                      </p>
                    </div>
                  </div>

                  <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-[#f8f7fc] p-5">
                      <p className="text-sm font-semibold text-[#85829d]">
                        Current role
                      </p>
                      <p className="mt-2 text-lg font-bold text-[#6954d1]">
                        Lender
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#f8f7fc] p-5">
                      <p className="text-sm font-semibold text-[#85829d]">
                        Account status
                      </p>
                      <p className={`mt-2 text-lg font-bold ${
                        profile.status === "active"
                          ? "text-green-600"
                          : "text-red-500"
                      }`}>
                        {profile.status
                          ? profile.status.charAt(0).toUpperCase() +
                            profile.status.slice(1)
                          : "Not available"}
                      </p>
                    </div>
                  </div>

                  {/* Switch Role */}
                  <div className="mb-7 rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-5">
                    <h3 className="text-lg font-extrabold text-[#25213d]">
                      Switch account role
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                      You can use the same BorrowBetter account as both a
                      Borrower and a Lender. Your existing account and listings
                      will remain unchanged.
                    </p>

                    <button
                      type="button"
                      onClick={handleRoleSwitch}
                      disabled={switchingRole}
                      className="mt-4 rounded-xl bg-[#6854cb] px-6 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {switchingRole
                        ? "Switching..."
                        : "Switch to Borrower"}
                    </button>
                  </div>

                  <form onSubmit={handleProfileUpdate} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#55516f]">
                        Full name
                      </label>

                      <input
                        type="text"
                        value={profileName}
                        onChange={(event) => setProfileName(event.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#55516f]">
                        Email address
                      </label>

                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(event) => setProfileEmail(event.target.value)}
                        placeholder="Enter your email address"
                        className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                        required
                      />
                    </div>

                    {profileError && (
                      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                        {profileError}
                      </p>
                    )}

                    {profileMessage && (
                      <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                        {profileMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="rounded-xl bg-[#6854cb] px-7 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingProfile ? "Saving..." : "Save changes"}
                    </button>
                  </form>
                </section>

                {/* Change Password */}
                <section className="rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
                  <div className="mb-6">
                    <h2 className="text-2xl font-extrabold text-[#25213d]">
                      Change password
                    </h2>

                    <p className="mt-2 text-sm text-[#85829d]">
                      Choose a new password to keep your account secure.
                    </p>
                  </div>

                  <form onSubmit={handlePasswordChange} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#55516f]">
                        Current password
                      </label>

                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        placeholder="Enter current password"
                        autoComplete="current-password"
                        className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#55516f]">
                        New password
                      </label>

                      <input
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        placeholder="Enter new password (minimum 8 characters)"
                        autoComplete="new-password"
                        className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#55516f]">
                        Confirm new password
                      </label>

                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder="Confirm your new password"
                        autoComplete="new-password"
                        className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                        required
                      />
                    </div>

                    {passwordError && (
                      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                        {passwordError}
                      </p>
                    )}

                    {passwordMessage && (
                      <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                        {passwordMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={changingPassword}
                      className="rounded-xl bg-[#6854cb] px-7 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {changingPassword ? "Updating..." : "Update password"}
                    </button>
                  </form>
                </section>
              </div>
            ) : null}
          </div>

        ) : (

          /* Other Sidebar Sections */
          <div>
            <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
              LENDER WORKSPACE
            </p>

            <h1 className="text-3xl font-extrabold text-[#25213d]">
              {activePage}
            </h1>

            <p className="mt-3 text-[#85829d]">
              We will build this section next.
            </p>
          </div>
        )}

      </main>
    </div>
  );
}

export default LenderHome;     
