
import { useEffect, useState } from "react";

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const today = new Date();
today.setHours(0, 0, 0, 0);

const defaultMapPosition = [9.9312, 76.2673];

const loadCashfreeSDK = () => {
  return new Promise((resolve, reject) => {
    if (window.Cashfree) {
      resolve();
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://sdk.cashfree.com/js/v3/cashfree.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener("load", resolve, { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("Unable to load Cashfree. Please try again.")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = () =>
      reject(new Error("Unable to load Cashfree. Please try again."));
    document.body.appendChild(script);
  });
};

export default function useBorrowerHome({ onRoleSwitch }) {
  const [activePage, setActivePage] = useState("Browse Items");

  // Items
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  // Messages
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messageStarting, setMessageStarting] = useState(false);
  const [messageStartError, setMessageStartError] = useState("");

  // Reviews
  const [myReviews, setMyReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");

  // Item reviews
  const [itemReviews, setItemReviews] = useState([]);
  const [itemReviewsLoading, setItemReviewsLoading] = useState(false);
  const [itemReviewsError, setItemReviewsError] = useState("");

  // Item review form
  const [itemReviewForms, setItemReviewForms] = useState({});
  const [itemReviewSubmitting, setItemReviewSubmitting] = useState({});
  const [itemReviewMessages, setItemReviewMessages] = useState({});
  const [reviewedBookingIds, setReviewedBookingIds] = useState({});

  // Bookings
  const [myBookings, setMyBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");

  // Cashfree payment
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBookingForPayment, setSelectedBookingForPayment] =
    useState(null);
  const [paymentPhone, setPaymentPhone] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");

  // Calendar
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDates, setSelectedDates] = useState([]);
  const [reservedDates, setReservedDates] = useState([]);

  // Borrower location
  const [borrowerLocation, setBorrowerLocation] = useState("");
  const [borrowerLatitude, setBorrowerLatitude] = useState(null);
  const [borrowerLongitude, setBorrowerLongitude] = useState(null);
  const [borrowerMapPosition, setBorrowerMapPosition] =
    useState(defaultMapPosition);

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [profileLocationLoading, setProfileLocationLoading] = useState(true);
  const [locationSaving, setLocationSaving] = useState(false);
  const [locationSavedMessage, setLocationSavedMessage] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  // Booking request
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  // AI Smart Item Finder
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [aiItems, setAiItems] = useState(null);

  // Profile
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);

  // Change password
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  // Role switching
  const [switchingRole, setSwitchingRole] = useState(false);

  // Fetch items
  useEffect(() => {
    let isActive = true;

    const fetchItems = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/items");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch items.");
        }

        if (isActive) {
          setItems(data.items || []);
        }
      } catch (error) {
        if (isActive) {
          setError(error.message || "Unable to load items.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchItems();

    return () => {
      isActive = false;
    };
  }, []);

  // Fetch borrower bookings
  const fetchMyBookings = async () => {
    try {
      setBookingsLoading(true);
      setBookingsError("");

      const response = await fetch(
        "http://localhost:5000/api/bookings/borrower",
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load your bookings.");
      }

      setMyBookings(data.bookings || []);
    } catch (error) {
      setBookingsError(error.message || "Unable to load your bookings.");
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    if (activePage !== "My Bookings") return;

    let isActive = true;

    const loadBookings = async () => {
      try {
        setBookingsLoading(true);
        setBookingsError("");

        const response = await fetch(
          "http://localhost:5000/api/bookings/borrower",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load your bookings.");
        }

        if (isActive) {
          setMyBookings(data.bookings || []);
        }
      } catch (error) {
        if (isActive) {
          setBookingsError(error.message || "Unable to load your bookings.");
        }
      } finally {
        if (isActive) {
          setBookingsLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      isActive = false;
    };
  }, [activePage]);

  // Fetch borrower reviews
  useEffect(() => {
    if (activePage !== "Reviews & Trust") return;

    let isActive = true;

    const fetchMyReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const response = await fetch(
          "http://localhost:5000/api/reviews/my-reviews",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load your reviews.");
        }

        if (isActive) {
          setMyReviews(data.reviews || []);
        }
      } catch (error) {
        if (isActive) {
          setReviewsError(error.message || "Unable to load your reviews.");
        }
      } finally {
        if (isActive) {
          setReviewsLoading(false);
        }
      }
    };

    fetchMyReviews();

    return () => {
      isActive = false;
    };
  }, [activePage]);

  // Fetch borrower profile
  useEffect(() => {
    if (activePage !== "My Profile") return;

    let isActive = true;

    const fetchProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError("");
        setProfileMessage("");

        const response = await fetch("http://localhost:5000/api/profile/me", {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your profile.");
        }

        const user = data.user || data.profile || data;

        if (isActive) {
          setProfile(user);
          setProfileName(user.name || "");
          setProfileEmail(user.email || "");
        }
      } catch (error) {
        if (isActive) {
          setProfileError(error.message || "Unable to load your profile.");
        }
      } finally {
        if (isActive) {
          setProfileLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isActive = false;
    };
  }, [activePage]);

  // Fetch saved borrower location
  useEffect(() => {
    let isActive = true;

    const fetchBorrowerLocation = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/profile/me", {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load saved location.");
        }

        const user = data.user || data.profile || data;

        if (
          isActive &&
          user.pickupLocation &&
          user.pickupLatitude != null &&
          user.pickupLongitude != null
        ) {
          setBorrowerLocation(user.pickupLocation);
          setBorrowerLatitude(user.pickupLatitude);
          setBorrowerLongitude(user.pickupLongitude);
          setBorrowerMapPosition([
            user.pickupLatitude,
            user.pickupLongitude,
          ]);
        }
      } catch (error) {
        console.error("Error loading borrower location:", error);
      } finally {
        if (isActive) {
          setProfileLocationLoading(false);
        }
      }
    };

    fetchBorrowerLocation();

    return () => {
      isActive = false;
    };
  }, []);

  // Fetch reserved dates for selected item
  useEffect(() => {
    if (!selectedItem?._id) {
      setReservedDates([]);
      return;
    }

    let isActive = true;

    const fetchReservedDates = async () => {
      try {
        setReservedDates([]);

        const response = await fetch(
          `http://localhost:5000/api/bookings/item/${selectedItem._id}/reserved-dates`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch reserved dates.");
        }

        if (isActive) {
          setReservedDates(data.reservedDates || []);
        }
      } catch (error) {
        console.error("Error fetching reserved dates:", error);

        if (isActive) {
          setReservedDates([]);
        }
      }
    };

    fetchReservedDates();

    return () => {
      isActive = false;
    };
  }, [selectedItem?._id]);

  // Fetch reviews for selected item
  useEffect(() => {
    if (!selectedItem?._id) {
      setItemReviews([]);
      setItemReviewsError("");
      setItemReviewsLoading(false);
      return;
    }

    let isActive = true;

    const fetchItemReviews = async () => {
      try {
        setItemReviewsLoading(true);
        setItemReviewsError("");

        const response = await fetch(
          `http://localhost:5000/api/reviews/item/${selectedItem._id}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load item reviews.");
        }

        if (isActive) {
          setItemReviews(data.reviews || []);
        }
      } catch (error) {
        console.error("Error fetching item reviews:", error);

        if (isActive) {
          setItemReviewsError(error.message || "Unable to load item reviews.");
          setItemReviews([]);
        }
      } finally {
        if (isActive) {
          setItemReviewsLoading(false);
        }
      }
    };

    fetchItemReviews();

    return () => {
      isActive = false;
    };
  }, [selectedItem?._id]);

  // Save profile
  const handleSaveProfile = async (event) => {
    event.preventDefault();

    if (!profileName.trim() || !profileEmail.trim()) {
      setProfileError("Name and email are required.");
      return;
    }

    try {
      setProfileSaving(true);
      setProfileError("");
      setProfileMessage("");

      const response = await fetch("http://localhost:5000/api/profile/me", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profileName.trim(),
          email: profileEmail.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update your profile.");
      }

      const updatedUser = data.user || data.profile || data;

      setProfile((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      setProfileName(updatedUser.name || profileName.trim());
      setProfileEmail(updatedUser.email || profileEmail.trim());

      setProfileMessage(data.message || "Profile updated successfully.");
    } catch (error) {
      setProfileError(error.message || "Unable to update your profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  // Change password
  const handleChangePassword = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Your new password must contain at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setPasswordSaving(true);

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
        throw new Error(data.message || "Unable to change your password.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage(data.message || "Password changed successfully.");
    } catch (error) {
      setPasswordError(error.message || "Unable to change your password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  // Switch the same account from Borrower to Lender
  const handleRoleSwitch = async () => {
    try {
      setSwitchingRole(true);
      setProfileError("");

      const response = await fetch("http://localhost:5000/api/profile/role", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: "lender",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to switch to Lender.");
      }

      const updatedUser = data.user || data.profile || {};

      setProfile((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      if (onRoleSwitch) {
        onRoleSwitch(updatedUser.activeRole || "lender");
      }
    } catch (error) {
      setProfileError(error.message || "Unable to switch to Lender.");
    } finally {
      setSwitchingRole(false);
    }
  };

  // Get address from coordinates
  const getAddressFromCoordinates = async (latitude, longitude) => {
    setBorrowerLatitude(latitude);
    setBorrowerLongitude(longitude);
    setBorrowerMapPosition([latitude, longitude]);
    setLocationLoading(true);
    setLocationError("");
    setLocationSavedMessage("");
    setBorrowerLocation("");

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
      );

      if (!response.ok) {
        throw new Error("Unable to find the address.");
      }

      const data = await response.json();

      setBorrowerLocation(
        data.display_name || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
      );
    } catch (error) {
      console.error("Reverse geocoding error:", error);

      setBorrowerLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);

      setLocationError(
        "Could not retrieve the address. You can edit the address manually."
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const handleBorrowerMapClick = (latitude, longitude) => {
    getAddressFromCoordinates(latitude, longitude);
  };

  // Use current location
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);
    setLocationError("");
    setLocationSavedMessage("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        getAddressFromCoordinates(
          position.coords.latitude,
          position.coords.longitude
        );
      },
      (error) => {
        console.error("Geolocation error:", error);
        setLocationLoading(false);

        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Please allow location access in your browser."
          );
        } else if (error.code === error.TIMEOUT) {
          setLocationError(
            "Getting your location timed out. Please try again."
          );
        } else {
          setLocationError("Unable to get your current location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleOpenLocationModal = () => {
    setLocationError("");
    setLocationSavedMessage("");
    setShowLocationModal(true);
  };

  // Save borrower location
  const handleSaveBorrowerLocation = async () => {
    if (!borrowerLocation.trim()) {
      setLocationError("Please select or enter your location.");
      return;
    }

    if (
      borrowerLatitude === null ||
      borrowerLongitude === null ||
      !Number.isFinite(Number(borrowerLatitude)) ||
      !Number.isFinite(Number(borrowerLongitude))
    ) {
      setLocationError("Please select your location on the map first.");
      return;
    }

    try {
      setLocationSaving(true);
      setLocationError("");
      setLocationSavedMessage("");

      const response = await fetch(
        "http://localhost:5000/api/profile/location",
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            pickupLocation: borrowerLocation.trim(),
            pickupLatitude: Number(borrowerLatitude),
            pickupLongitude: Number(borrowerLongitude),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save your location.");
      }

      const savedUser = data.user || data.profile || {};

      setBorrowerLocation(
        savedUser.pickupLocation || borrowerLocation.trim()
      );

      setBorrowerLatitude(
        savedUser.pickupLatitude ?? Number(borrowerLatitude)
      );

      setBorrowerLongitude(
        savedUser.pickupLongitude ?? Number(borrowerLongitude)
      );

      setBorrowerMapPosition([
        savedUser.pickupLatitude ?? Number(borrowerLatitude),
        savedUser.pickupLongitude ?? Number(borrowerLongitude),
      ]);

      setLocationSavedMessage(
        data.message || "Your location has been saved successfully."
      );

      setShowLocationModal(false);
    } catch (error) {
      setLocationError(error.message || "Unable to save your location.");
    } finally {
      setLocationSaving(false);
    }
  };

  // AI Smart Item Finder
  const handleAiSearch = async () => {
    if (!aiQuery.trim()) {
      setAiError("Please describe the item you are looking for.");
      return;
    }

    try {
      setAiLoading(true);
      setAiError("");
      setAiMessage("");
      setAiItems(null);
      setSearch("");
      setSelectedCategory("All");

      const response = await fetch(
        "http://localhost:5000/api/ai/smart-finder",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: aiQuery,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI search failed.");
      }

      setAiItems(data.items || []);
      setAiMessage(data.message || "Here are your matching items.");
    } catch (error) {
      setAiError(error.message || "Unable to search with AI right now.");
    } finally {
      setAiLoading(false);
    }
  };

  // Categories and filtered items
  const categories = [
    "All",
    ...new Set(items.map((item) => item.category?.name).filter(Boolean)),
  ];

  const displayedItems = aiItems !== null ? aiItems : items;

  const filteredItems = displayedItems.filter((item) => {
    const categoryName = item.category?.name || "";

    const matchesSearch = [item.title, categoryName, item.location]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || categoryName === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const isAiMode = aiItems !== null;
  const aiMatchedCount = aiItems?.length || 0;

  const handleNormalSearch = (value) => {
    setSearch(value);
    setAiItems(null);
    setAiMessage("");
    setAiError("");
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    setAiItems(null);
    setAiMessage("");
    setAiError("");
  };

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setSelectedDates([]);
    setShowCalendar(false);
    setBookingMessage("");
    setBookingError("");
    setMessageStartError("");
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  // Start a conversation with the lender
  const handleMessageLender = async () => {
    if (!selectedItem?._id) {
      setMessageStartError("Please select an item first.");
      return;
    }

    try {
      setMessageStarting(true);
      setMessageStartError("");

      const response = await fetch(
        "http://localhost:5000/api/chat/conversation",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            itemId: selectedItem._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to start a conversation with the lender."
        );
      }

      if (!data.conversation?._id) {
        throw new Error(
          "The conversation could not be opened. Please try again."
        );
      }

      setSelectedConversationId(data.conversation._id);
      setSelectedItem(null);
      setSelectedDates([]);
      setShowCalendar(false);
      setActivePage("Messages");
    } catch (error) {
      setMessageStartError(
        error.message || "Unable to message the lender right now."
      );
    } finally {
      setMessageStarting(false);
    }
  };

  // Google Maps URL
  const getMapUrl = (item) => {
    if (item.latitude != null && item.longitude != null) {
      return `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
    }

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      item.location || ""
    )}`;
  };

  // Calendar
  const blockedDates = Array.isArray(selectedItem?.blockedDates)
    ? selectedItem.blockedDates
    : [];

  const handleDateClick = (dateKey) => {
    if (
      blockedDates.includes(dateKey) ||
      reservedDates.includes(dateKey)
    ) {
      return;
    }

    setSelectedDates((previousDates) =>
      previousDates.includes(dateKey)
        ? previousDates.filter((date) => date !== dateKey)
        : [...previousDates, dateKey].sort()
    );
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(
      (previousMonth) =>
        new Date(
          previousMonth.getFullYear(),
          previousMonth.getMonth() - 1,
          1
        )
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (previousMonth) =>
        new Date(
          previousMonth.getFullYear(),
          previousMonth.getMonth() + 1,
          1
        )
    );
  };

  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const startingDay = (firstDay.getDay() + 6) % 7;
    const days = [];

    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= totalDays; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const calendarDays = getCalendarDays();

  const totalBookingAmount =
    selectedDates.length * (selectedItem?.pricePerDay || 0);

  // Review date formatting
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

  const formatBookingDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(`${dateValue}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPaymentDeadline = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getBookingStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "confirmed":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-purple-100 text-purple-700";
      case "rejected":
      case "expired":
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // Item review form
  const handleItemReviewInputChange = (bookingId, field, value) => {
    setItemReviewForms((previous) => ({
      ...previous,
      [bookingId]: {
        rating: previous[bookingId]?.rating ?? 5,
        comment: previous[bookingId]?.comment ?? "",
        [field]: value,
      },
    }));
  };

  // Submit item review
  const handleSubmitItemReview = async (bookingId) => {
    const form = itemReviewForms[bookingId] || {
      rating: 5,
      comment: "",
    };

    const rating = Number(form.rating);
    const comment = (form.comment || "").trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setItemReviewMessages((previous) => ({
        ...previous,
        [bookingId]: {
          type: "error",
          text: "Please select a rating from 1 to 5.",
        },
      }));
      return;
    }

    if (!comment) {
      setItemReviewMessages((previous) => ({
        ...previous,
        [bookingId]: {
          type: "error",
          text: "Please write a review.",
        },
      }));
      return;
    }

    try {
      setItemReviewSubmitting((previous) => ({
        ...previous,
        [bookingId]: true,
      }));

      setItemReviewMessages((previous) => ({
        ...previous,
        [bookingId]: null,
      }));

      const response = await fetch(
        "http://localhost:5000/api/reviews/item",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            bookingId,
            rating,
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 400 &&
          typeof data.message === "string" &&
          data.message.toLowerCase().includes("already reviewed")
        ) {
          setReviewedBookingIds((previous) => ({
            ...previous,
            [bookingId]: true,
          }));
        }

        throw new Error(data.message || "Failed to submit item review.");
      }

      setReviewedBookingIds((previous) => ({
        ...previous,
        [bookingId]: true,
      }));

      setItemReviewMessages((previous) => ({
        ...previous,
        [bookingId]: {
          type: "success",
          text: data.message || "Item review submitted successfully.",
        },
      }));
    } catch (error) {
      setItemReviewMessages((previous) => ({
        ...previous,
        [bookingId]: {
          type: "error",
          text: error.message || "Failed to submit item review.",
        },
      }));
    } finally {
      setItemReviewSubmitting((previous) => ({
        ...previous,
        [bookingId]: false,
      }));
    }
  };

  // Request booking
  const handleRequestBooking = async () => {
    if (!selectedItem) {
      setBookingError("Please select an item first.");
      return;
    }

    if (selectedDates.length === 0) {
      setBookingError("Please select at least one date.");
      return;
    }

    if (profileLocationLoading) {
      setBookingError("Please wait while your saved location is loading.");
      return;
    }

    if (
      !borrowerLocation.trim() ||
      borrowerLatitude === null ||
      borrowerLongitude === null
    ) {
      setBookingError(
        "Please add your location using the Add Location button before requesting a booking."
      );
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError("");
      setBookingMessage("");

      const response = await fetch(
        "http://localhost:5000/api/bookings",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            itemId: selectedItem._id,
            selectedDates,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send booking request.");
      }

      setBookingMessage(
        data.message || "Your booking request was sent successfully."
      );
    } catch (error) {
      setBookingError(error.message || "Could not send your booking request.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Payment modal
  const handleOpenPaymentModal = (booking) => {
    setSelectedBookingForPayment(booking);
    setPaymentPhone("");
    setPaymentError("");
    setPaymentMessage("");
    setShowPaymentModal(true);
  };

  // Continue to Cashfree payment
  const handleContinueToPayment = async () => {
    const cleanedPhone = paymentPhone.replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setPaymentError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!selectedBookingForPayment?._id) {
      setPaymentError("Booking details are missing. Please try again.");
      return;
    }

    try {
      setPaymentLoading(true);
      setPaymentError("");
      setPaymentMessage("");

      const createResponse = await fetch(
        `http://localhost:5000/api/bookings/${selectedBookingForPayment._id}/create-payment`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone: cleanedPhone,
          }),
        }
      );

      const createData = await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(createData.message || "Unable to start the payment.");
      }

      if (!createData.paymentSessionId) {
        throw new Error(
          "Payment session was not received from the server. Please try again."
        );
      }

      await loadCashfreeSDK();

      if (!window.Cashfree) {
        throw new Error("Cashfree could not be initialized. Please try again.");
      }

      const cashfree = window.Cashfree({
        mode: "sandbox",
      });

      setShowPaymentModal(false);

      await cashfree.checkout({
        paymentSessionId: createData.paymentSessionId,
        redirectTarget: "_modal",
      });

      const verifyResponse = await fetch(
        `http://localhost:5000/api/bookings/${selectedBookingForPayment._id}/verify-payment`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        }
      );

      const verifyData = await verifyResponse.json();

      if (!verifyResponse.ok) {
        throw new Error(
          verifyData.message ||
            "Payment could not be verified. If you completed the payment, refresh your bookings and check the status."
        );
      }

      setPaymentMessage(
        verifyData.message || "Payment verification completed."
      );

      await fetchMyBookings();

      setSelectedBookingForPayment(null);
      setPaymentPhone("");
    } catch (error) {
      setPaymentError(
        error.message || "Something went wrong while processing your payment."
      );

      await fetchMyBookings();
    } finally {
      setPaymentLoading(false);
    }
  };

  return {
    // Navigation
    activePage,
    setActivePage,

    // Items and search
    items,
    search,
    setSearch,
    handleNormalSearch,
    loading,
    error,
    filteredItems,
    categories,
    selectedCategory,
    handleCategoryChange,
    selectedItem,
    setSelectedItem,
    handleViewDetails,

    // Location
    handleOpenLocationModal,
    profileLocationLoading,
    borrowerLocation,
    setBorrowerLocation,
    borrowerLatitude,
    borrowerLongitude,
    borrowerMapPosition,
    showLocationModal,
    setShowLocationModal,
    setLocationError,
    setLocationSavedMessage,
    locationSavedMessage,
    handleUseCurrentLocation,
    locationLoading,
    handleBorrowerMapClick,
    locationError,
    handleSaveBorrowerLocation,
    locationSaving,

    // Calendar
    setSelectedDates,
    setShowCalendar,
    showCalendar,
    selectedDates,
    reservedDates,
    blockedDates,
    calendarDays,
    currentMonth,
    today,
    handlePreviousMonth,
    handleNextMonth,
    handleDateClick,
    formatDateKey,
    totalBookingAmount,

    // Booking request
    handleRequestBooking,
    bookingLoading,
    bookingError,
    bookingMessage,
    getMapUrl,

    // Messages
    selectedConversationId,
    setSelectedConversationId,
    initialConversationId: selectedConversationId,
    handleMessageLender,
    messageStarting,
    messageStartError,

    // Item reviews
    itemReviewsLoading,
    itemReviewsError,
    itemReviews,
    formatReviewDate,

    // AI Smart Item Finder
    aiQuery,
    setAiQuery,
    aiError,
    setAiError,
    aiMessage,
    setAiMessage,
    aiItems,
    setAiItems,
    handleAiSearch,
    aiLoading,
    isAiMode,
    aiMatchedCount,

    // Bookings
    paymentMessage,
    bookingsLoading,
    bookingsError,
    myBookings,
    fetchMyBookings,
    formatBookingDate,
    formatPaymentDeadline,
    getBookingStatusStyle,
    handleOpenPaymentModal,

    // Booking reviews
    reviewedBookingIds,
    itemReviewMessages,
    itemReviewForms,
    handleItemReviewInputChange,
    itemReviewSubmitting,
    handleSubmitItemReview,

    // Payment
    showPaymentModal,
    setShowPaymentModal,
    setPaymentError,
    paymentLoading,
    selectedBookingForPayment,
    paymentPhone,
    setPaymentPhone,
    paymentError,
    handleContinueToPayment,

    // My reviews
    reviewsLoading,
    reviewsError,
    myReviews,

    // Profile
    profile,
    profileLoading,
    profileError,
    setProfileError,
    profileMessage,
    setProfileMessage,
    profileName,
    setProfileName,
    profileEmail,
    setProfileEmail,
    profileSaving,
    savingProfile: profileSaving,
    handleSaveProfile,

    // Password
    showPasswordForm,
    setShowPasswordForm,
    setPasswordError,
    setPasswordMessage,
    setCurrentPassword,
    setNewPassword,
    setConfirmPassword,
    passwordError,
    passwordMessage,
    passwordSaving,
    changingPassword: passwordSaving,
    handleChangePassword,
    currentPassword,
    newPassword,
    confirmPassword,

    // Role switching
    onRoleSwitch,
    switchingRole,
    handleRoleSwitch,
    handleSwitchRole: handleRoleSwitch,
  };
}
