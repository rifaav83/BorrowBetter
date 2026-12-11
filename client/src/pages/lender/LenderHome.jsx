
import { useEffect, useState } from "react";
import LenderSidebar from "./components/LenderSidebar";
import AddItem from "./AddItem";
import BookingRequests from "./BookingRequests";
import Messages from "../../components/messages/Messages";
import LenderItemsPage from "./components/LenderItemsPage";
import LenderProfilePage from "./components/LenderProfilePage";
import BorrowerReviewsPage from "./components/BorrowerReviewsPage";

function LenderHome({ onRoleSwitch }) {
  const [activePage, setActivePage] = useState("My Items");

  const [items, setItems] = useState([]);
  const [activeImageIndexes, setActiveImageIndexes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Item reviews
  const [expandedReviewItemId, setExpandedReviewItemId] = useState(null);
  const [itemReviewsById, setItemReviewsById] = useState({});
  const [itemReviewsLoadingById, setItemReviewsLoadingById] = useState({});
  const [itemReviewsErrorById, setItemReviewsErrorById] = useState({});

  // Profile states
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");

  // Password states
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Role switching
  const [switchingRole, setSwitchingRole] = useState(false);

  // Fetch lender's items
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
      setPasswordError(
        "Your new password must contain at least 8 characters."
      );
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

  // Format review date
  const formatReviewDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Fetch reviews for an item
  const fetchItemReviews = async (itemId) => {
    try {
      setItemReviewsLoadingById((prev) => ({
        ...prev,
        [itemId]: true,
      }));

      setItemReviewsErrorById((prev) => ({
        ...prev,
        [itemId]: "",
      }));

      const response = await fetch(
        `http://localhost:5000/api/reviews/item/${itemId}`,
        {
          method: "GET",
          credentials: "include",
        }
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

      setItemReviewsById((prev) => ({
        ...prev,
        [itemId]: [],
      }));
    } finally {
      setItemReviewsLoadingById((prev) => ({
        ...prev,
        [itemId]: false,
      }));
    }
  };

  // Show or hide item reviews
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

  // Navigate to Add an item
  const handleAddItem = () => {
    setActivePage("Add an item");
  };

  // Show next image
  const handleNextImage = (itemId, totalImages) => {
    setActiveImageIndexes((prevIndexes) => {
      const currentIndex = prevIndexes[itemId] || 0;

      return {
        ...prevIndexes,
        [itemId]: Math.min(currentIndex + 1, totalImages - 1),
      };
    });
  };

  // Show previous image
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
          <LenderItemsPage
            handleAddItem={handleAddItem}
            loading={loading}
            error={error}
            items={items}
            activeImageIndexes={activeImageIndexes}
            handlePreviousImage={handlePreviousImage}
            handleNextImage={handleNextImage}
            handleToggleItemReviews={handleToggleItemReviews}
            expandedReviewItemId={expandedReviewItemId}
            itemReviewsLoadingById={itemReviewsLoadingById}
            itemReviewsErrorById={itemReviewsErrorById}
            itemReviewsById={itemReviewsById}
            formatReviewDate={formatReviewDate}
          />
        ) : activePage === "Add an item" ? (
          <AddItem />
        ) : activePage === "Booking requests" ? (
          <BookingRequests />
        ) : activePage === "Messages" ? (
          <Messages currentRole="lender" />
        ) : activePage === "Delivery management" ? (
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
        ) : activePage === "Borrower reviews" ? (
          <BorrowerReviewsPage />
        ) : activePage === "My profile" ? (
          <LenderProfilePage
            profile={profile}
            profileLoading={profileLoading}
            profileError={profileError}
            profileMessage={profileMessage}
            profileName={profileName}
            setProfileName={setProfileName}
            profileEmail={profileEmail}
            setProfileEmail={setProfileEmail}
            savingProfile={savingProfile}
            handleSaveProfile={handleProfileUpdate}
            showPasswordForm={showPasswordForm}
            setShowPasswordForm={setShowPasswordForm}
            setPasswordError={setPasswordError}
            setPasswordMessage={setPasswordMessage}
            setCurrentPassword={setCurrentPassword}
            setNewPassword={setNewPassword}
            setConfirmPassword={setConfirmPassword}
            passwordError={passwordError}
            passwordMessage={passwordMessage}
            changingPassword={changingPassword}
            handleChangePassword={handlePasswordChange}
            currentPassword={currentPassword}
            newPassword={newPassword}
            confirmPassword={confirmPassword}
            handleRoleSwitch={handleRoleSwitch}
            switchingRole={switchingRole}
          />
        ) : (
          <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
            <p className="font-semibold text-[#85829d]">
              Page not found
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default LenderHome;
