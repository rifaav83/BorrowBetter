import { useEffect, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import Messages from "../../components/Messages";
import "leaflet/dist/leaflet.css";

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

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      onMapClick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function MapCenterUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) map.setView(position, 16);
  }, [map, position]);

  return null;
}

function BorrowerHome({ onRoleSwitch }) {
  const [activePage, setActivePage] = useState("Browse Items");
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

  // Item reviews (selected item detail)
  const [itemReviews, setItemReviews] = useState([]);
  const [itemReviewsLoading, setItemReviewsLoading] = useState(false);
  const [itemReviewsError, setItemReviewsError] = useState("");

  // Item review form (completed bookings)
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

  // Saved borrower location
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

  // Borrower profile
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);

  // Change password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  // Switch to lender
  const [switchingRole, setSwitchingRole] = useState(false);

  // Fetch approved and available items
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/items");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch items");
        }
        setItems(data.items || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  const fetchMyBookings = async () => {
    try {
      setBookingsLoading(true);
      setBookingsError("");
      const response = await fetch(
        "http://localhost:5000/api/bookings/borrower",
        { method: "GET", credentials: "include" }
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
          { method: "GET", credentials: "include" }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to load your bookings.");
        }
        if (isActive) setMyBookings(data.bookings || []);
      } catch (error) {
        if (isActive) {
          setBookingsError(error.message || "Unable to load your bookings.");
        }
      } finally {
        if (isActive) setBookingsLoading(false);
      }
    };

    loadBookings();
    return () => {
      isActive = false;
    };
  }, [activePage]);

  useEffect(() => {
    if (activePage !== "Reviews & Trust") return;
    let isActive = true;

    const fetchMyReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");
        const response = await fetch(
          "http://localhost:5000/api/reviews/my-reviews",
          { method: "GET", credentials: "include" }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to load your reviews.");
        }
        if (isActive) setMyReviews(data.reviews || []);
      } catch (error) {
        if (isActive) {
          setReviewsError(error.message || "Unable to load your reviews.");
        }
      } finally {
        if (isActive) setReviewsLoading(false);
      }
    };

    fetchMyReviews();
    return () => {
      isActive = false;
    };
  }, [activePage]);

  // Load the borrower profile whenever My Profile is opened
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
        if (isActive) setProfileLoading(false);
      }
    };

    fetchProfile();
    return () => {
      isActive = false;
    };
  }, [activePage]);

  // Load saved borrower location
  useEffect(() => {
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
        setProfileLocationLoading(false);
      }
    };

    fetchBorrowerLocation();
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
          { method: "GET", credentials: "include" }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch reserved dates.");
        }
        if (isActive) setReservedDates(data.reservedDates || []);
      } catch (error) {
        console.error("Error fetching reserved dates:", error);
        if (isActive) setReservedDates([]);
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
          { method: "GET", credentials: "include" }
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
        if (isActive) setItemReviewsLoading(false);
      }
    };

    fetchItemReviews();

    return () => {
      isActive = false;
    };
  }, [selectedItem?._id]);

  // Save profile name and email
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
        headers: { "Content-Type": "application/json" },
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
      setProfile((previous) => ({ ...previous, ...updatedUser }));
      setProfileName(updatedUser.name || profileName.trim());
      setProfileEmail(updatedUser.email || profileEmail.trim());
      setProfileMessage(data.message || "Profile updated successfully.");
    } catch (error) {
      setProfileError(error.message || "Unable to update your profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  // Change account password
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentPassword, newPassword }),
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

  // Switch the same account from borrower mode to lender mode
  const handleRoleSwitch = async () => {
    try {
      setSwitchingRole(true);
      setProfileError("");
      const response = await fetch("http://localhost:5000/api/profile/role", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "lender" }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to switch to Lender.");
      }

      const updatedUser = data.user || data.profile || {};
      setProfile((previous) => ({ ...previous, ...updatedUser }));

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
      if (!response.ok) throw new Error("Unable to find the address.");
      const data = await response.json();
      setBorrowerLocation(
        data.display_name ||
          `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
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
          setLocationError("Getting your location timed out. Please try again.");
        } else {
          setLocationError("Unable to get your current location.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleOpenLocationModal = () => {
    setLocationError("");
    setLocationSavedMessage("");
    setShowLocationModal(true);
  };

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
          headers: { "Content-Type": "application/json" },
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: aiQuery }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "AI search failed.");
      setAiItems(data.items || []);
      setAiMessage(data.message || "Here are your matching items.");
    } catch (error) {
      setAiError(error.message || "Unable to search with AI right now.");
    } finally {
      setAiLoading(false);
    }
  };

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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId: selectedItem._id }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.message || "Unable to start a conversation with the lender."
        );
      }
      if (!data.conversation?._id) {
        throw new Error("The conversation could not be opened. Please try again.");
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

  const getMapUrl = (item) => {
    if (item.latitude != null && item.longitude != null) {
      return `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      item.location || ""
    )}`;
  };

  const blockedDates = Array.isArray(selectedItem?.blockedDates)
    ? selectedItem.blockedDates
    : [];

  const handleDateClick = (dateKey) => {
    if (blockedDates.includes(dateKey) || reservedDates.includes(dateKey)) {
      return;
    }

    setSelectedDates((prevDates) =>
      prevDates.includes(dateKey)
        ? prevDates.filter((date) => date !== dateKey)
        : [...prevDates, dateKey].sort()
    );
  };

  const handleItemReviewInputChange = (bookingId, field, value) => {
    setItemReviewForms((prev) => ({
      ...prev,
      [bookingId]: {
        rating: prev[bookingId]?.rating ?? 5,
        comment: prev[bookingId]?.comment ?? "",
        [field]: value,
      },
    }));
  };

  const handleSubmitItemReview = async (bookingId) => {
    const form = itemReviewForms[bookingId] || { rating: 5, comment: "" };
    const rating = Number(form.rating);
    const comment = (form.comment || "").trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setItemReviewMessages((prev) => ({
        ...prev,
        [bookingId]: { type: "error", text: "Please select a rating from 1 to 5." },
      }));
      return;
    }

    if (!comment) {
      setItemReviewMessages((prev) => ({
        ...prev,
        [bookingId]: { type: "error", text: "Please write a review." },
      }));
      return;
    }

    try {
      setItemReviewSubmitting((prev) => ({ ...prev, [bookingId]: true }));
      setItemReviewMessages((prev) => ({ ...prev, [bookingId]: null }));

      const response = await fetch("http://localhost:5000/api/reviews/item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ bookingId, rating, comment }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 400 &&
          typeof data.message === "string" &&
          data.message.toLowerCase().includes("already reviewed")
        ) {
          setReviewedBookingIds((prev) => ({ ...prev, [bookingId]: true }));
        }
        throw new Error(data.message || "Failed to submit item review.");
      }

      setReviewedBookingIds((prev) => ({ ...prev, [bookingId]: true }));
      setItemReviewMessages((prev) => ({
        ...prev,
        [bookingId]: {
          type: "success",
          text: data.message || "Item review submitted successfully.",
        },
      }));
    } catch (error) {
      setItemReviewMessages((prev) => ({
        ...prev,
        [bookingId]: {
          type: "error",
          text: error.message || "Failed to submit item review.",
        },
      }));
    } finally {
      setItemReviewSubmitting((prev) => ({ ...prev, [bookingId]: false }));
    }
  };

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

      const response = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: selectedItem._id,
          selectedDates,
        }),
      });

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

  const handleOpenPaymentModal = (booking) => {
    setSelectedBookingForPayment(booking);
    setPaymentPhone("");
    setPaymentError("");
    setPaymentMessage("");
    setShowPaymentModal(true);
  };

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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: cleanedPhone }),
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

      const cashfree = window.Cashfree({ mode: "sandbox" });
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
          headers: { "Content-Type": "application/json" },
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

  const handlePreviousMonth = () => {
    setCurrentMonth(
      (prevMonth) =>
        new Date(prevMonth.getFullYear(), prevMonth.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (prevMonth) =>
        new Date(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 1)
    );
  };

  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const startingDay = (firstDay.getDay() + 6) % 7;
    const days = [];

    for (let i = 0; i < startingDay; i++) days.push(null);
    for (let day = 1; day <= totalDays; day++) {
      days.push(new Date(year, month, day));
    }
    return days;
  };

  const calendarDays = getCalendarDays();
  const totalBookingAmount =
    selectedDates.length * (selectedItem?.pricePerDay || 0);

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

  const formatBookingDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";
    const date = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateValue;
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPaymentDeadline = (dateValue) => {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";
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

  return (
    <div className="flex min-h-screen bg-[#f7f6fc]">
      {/* Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 border-r border-[#e9e6f3] bg-white md:sticky md:top-0 md:flex md:flex-col">
        <div className="border-b border-[#e9e6f3] px-6 py-7">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#25213d]">
            <span className="mr-2 text-[#6954d1]">B.</span>
            BorrowBetter
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-8">
          <p className="mb-5 px-3 text-xs font-extrabold tracking-[2px] text-[#aaa6bc]">
            BORROWER WORKSPACE
          </p>

          {[
            { name: "Browse Items", icon: "⌕" },
            { name: "My Bookings", icon: "▣" },
            { name: "Rental Cart", icon: "🛒" },
            { name: "Messages", icon: "✉" },
            { name: "Reviews & Trust", icon: "☆" },
            { name: "My Profile", icon: "◉" },
          ].map((page) => (
            <button
              key={page.name}
              type="button"
              onClick={() => {
                setActivePage(page.name);
                setSelectedItem(null);
                setSelectedDates([]);
                setShowCalendar(false);
              }}
              className={`mb-2 flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left font-semibold transition ${
                activePage === page.name
                  ? "bg-[#f0ecff] text-[#6954d1]"
                  : "text-[#85829d] hover:bg-[#f8f7fc]"
              }`}
            >
              <span className="text-xl">{page.icon}</span>
              {page.name}
            </button>
          ))}
        </div>

        <div className="m-4 rounded-2xl bg-[#f3f0ff] p-5">
          <h3 className="font-bold text-[#25213d]">Need a hand?</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
            Discover useful items and rent them easily with BorrowBetter.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        {/* Top Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e9e6f3] bg-white px-5 py-5 md:px-8">
          <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#e9e6f3] bg-[#f9f8fc] px-4 py-3 md:max-w-xl">
            <span className="mr-3 text-lg text-[#85829d]">⌕</span>
            <input
              type="text"
              value={search}
              onChange={(e) => handleNormalSearch(e.target.value)}
              placeholder="Search cameras, tools, electronics..."
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[#aaa6bc]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleOpenLocationModal}
              className="flex max-w-[220px] items-center gap-2 rounded-xl border border-[#e9e6f3] px-4 py-3 text-sm font-semibold text-[#6954d1] transition hover:bg-[#f8f7fc]"
            >
              <span>📍</span>
              <span className="truncate">
                {profileLocationLoading
                  ? "Loading Location..."
                  : borrowerLocation
                    ? "Edit Location"
                    : "Add Location"}
              </span>
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="rounded-xl border border-[#e9e6f3] p-3 text-[#6954d1] hover:bg-[#f8f7fc]"
            >
              ♧
            </button>

            <div className="flex items-center gap-2 rounded-xl border border-[#e9e6f3] px-3 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eae4ff] font-bold text-[#6954d1]">
                B
              </div>
              <span className="hidden text-sm font-semibold text-[#25213d] sm:block">
                Borrower
              </span>
            </div>
          </div>
        </header>

        {/* Add / Edit Location Popup */}
        {showLocationModal && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl md:p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#25213d] md:text-2xl">
                    {borrowerLocation
                      ? "Your Pickup Location"
                      : "Add Your Location"}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                    Select your location on the map or use your current
                    location. The lender will be able to see this location when
                    you send a booking request.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowLocationModal(false);
                    setLocationError("");
                  }}
                  aria-label="Close location popup"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f0ff] text-lg font-bold text-[#6954d1] hover:bg-[#e9e3ff]"
                >
                  ×
                </button>
              </div>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locationLoading}
                className="mb-4 rounded-xl bg-[#6954d1] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {locationLoading
                  ? "Getting Location..."
                  : "📍 Use Current Location"}
              </button>

              <div className="overflow-hidden rounded-2xl border border-[#e9e6f3]">
                <MapContainer
                  key={`${borrowerMapPosition[0]}-${borrowerMapPosition[1]}`}
                  center={borrowerMapPosition}
                  zoom={borrowerLocation ? 16 : 13}
                  scrollWheelZoom={true}
                  style={{ height: "320px", width: "100%", zIndex: 0 }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapClickHandler onMapClick={handleBorrowerMapClick} />
                  <MapCenterUpdater position={borrowerMapPosition} />
                  {borrowerLatitude !== null &&
                    borrowerLongitude !== null && (
                      <Marker
                        position={[borrowerLatitude, borrowerLongitude]}
                      />
                    )}
                </MapContainer>
              </div>

              <p className="mt-2 text-xs text-[#85829d]">
                Click anywhere on the map to choose your location.
              </p>

              {locationLoading && (
                <p className="mt-3 text-sm font-semibold text-[#6954d1]">
                  Finding your address...
                </p>
              )}

              <div className="mt-5">
                <label
                  htmlFor="borrower-pickup-location"
                  className="mb-2 block text-sm font-bold text-[#25213d]"
                >
                  Your Address
                </label>
                <textarea
                  id="borrower-pickup-location"
                  value={borrowerLocation}
                  onChange={(e) => {
                    setBorrowerLocation(e.target.value);
                    setLocationError("");
                    setLocationSavedMessage("");
                  }}
                  rows={3}
                  placeholder="Select a location on the map to get your address, or edit the address here..."
                  className="w-full resize-none rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm leading-relaxed text-[#25213d] outline-none transition focus:border-[#6954d1]"
                />
              </div>
              {borrowerLatitude !== null &&
                borrowerLongitude !== null && (
                  <p className="mt-3 text-xs text-[#85829d]">
                    Latitude: {Number(borrowerLatitude).toFixed(6)}
                    {" | "}
                    Longitude: {Number(borrowerLongitude).toFixed(6)}
                  </p>
                )}

              {locationError && (
                <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                  {locationError}
                </p>
              )}

              {locationSavedMessage && (
                <p className="mt-3 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                  {locationSavedMessage}
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowLocationModal(false);
                    setLocationError("");
                  }}
                  className="rounded-xl border border-[#e9e6f3] px-5 py-3 text-sm font-bold text-[#85829d] transition hover:bg-[#f8f7fc]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveBorrowerLocation}
                  disabled={
                    locationSaving ||
                    locationLoading ||
                    !borrowerLocation.trim() ||
                    borrowerLatitude === null ||
                    borrowerLongitude === null
                  }
                  className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {locationSaving ? "Saving..." : "Save Location"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cashfree Phone Number Popup */}
        {showPaymentModal && (
          <div className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl md:p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#25213d]">
                    Complete Your Payment
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                    Enter your mobile number to continue to the secure Cashfree
                    payment page.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!paymentLoading) {
                      setShowPaymentModal(false);
                      setPaymentError("");
                    }
                  }}
                  disabled={paymentLoading}
                  aria-label="Close payment popup"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f0ff] text-lg font-bold text-[#6954d1] hover:bg-[#e9e3ff] disabled:opacity-50"
                >
                  ×
                </button>
              </div>

              {selectedBookingForPayment && (
                <div className="mb-5 rounded-2xl bg-[#f8f6ff] p-4">
                  <p className="text-sm font-semibold text-[#85829d]">
                    Amount to pay
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#6954d1]">
                    ₹
                    {Number(
                      selectedBookingForPayment.totalAmount || 0
                    ).toLocaleString("en-IN")}
                  </p>
                </div>
              )}

              <label
                htmlFor="payment-phone"
                className="mb-2 block text-sm font-bold text-[#25213d]"
              >
                Mobile Number
              </label>

              <div className="flex overflow-hidden rounded-xl border border-[#e9e6f3] focus-within:border-[#6954d1]">
                <span className="flex items-center border-r border-[#e9e6f3] bg-[#f8f7fc] px-4 text-sm font-bold text-[#25213d]">
                  +91
                </span>
                <input
                  id="payment-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={paymentPhone}
                  onChange={(e) => {
                    setPaymentPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10)
                    );
                    setPaymentError("");
                  }}
                  placeholder="10-digit mobile number"
                  disabled={paymentLoading}
                  className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
                />
              </div>

              <p className="mt-2 text-xs text-[#85829d]">
                This number will be used for this payment. It will not change
                your profile or signup details.
              </p>

              {paymentError && (
                <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                  {paymentError}
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowPaymentModal(false);
                    setPaymentError("");
                  }}
                  disabled={paymentLoading}
                  className="rounded-xl border border-[#e9e6f3] px-5 py-3 text-sm font-bold text-[#85829d] hover:bg-[#f8f7fc] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleContinueToPayment}
                  disabled={paymentLoading || paymentPhone.length !== 10}
                  className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {paymentLoading ? "Please wait..." : "Continue to Pay"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <div className="px-5 py-8 md:px-8 md:py-10">
          {activePage === "Browse Items" ? (
            selectedItem ? (
              <div className="rounded-3xl border border-[#e9e6f3] bg-white p-6 md:p-8">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedItem(null);
                    setSelectedDates([]);
                    setShowCalendar(false);
                  }}
                  className="mb-6 font-bold text-[#6954d1] hover:underline"
                >
                  ← Back to Browse Items
                </button>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl bg-[#f0ecff]">
                    {selectedItem.images?.length > 0 ? (
                      <img
                        src={selectedItem.images[0]}
                        alt={selectedItem.title}
                        className="h-full max-h-[450px] w-full object-cover"
                      />
                    ) : (
                      <span className="text-6xl text-[#aaa6bc]">▤</span>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-bold uppercase tracking-wide text-[#6954d1]">
                      {selectedItem.category?.name || "Other"}
                    </p>

                    <h1 className="text-3xl font-extrabold text-[#25213d]">
                      {selectedItem.title}
                    </h1>

                    <p className="mt-4 text-2xl font-extrabold text-[#6954d1]">
                      ₹{selectedItem.pricePerDay}
                      <span className="text-sm font-medium text-[#85829d]">
                        {" "}/ day
                      </span>
                    </p>

                    <div className="mt-6 space-y-4 text-sm text-[#85829d]">
                      <p>
                        📍 <strong className="text-[#25213d]">Location:</strong>{" "}
                        {selectedItem.location || "Not specified"}
                      </p>
                      <p>
                        👤 <strong className="text-[#25213d]">Lender:</strong>{" "}
                        {selectedItem.lender?.name ||
                          "Lender information unavailable"}
                      </p>
                    </div>

                    <div className="mt-8 border-t border-[#e9e6f3] pt-6">
                      <h2 className="text-lg font-bold text-[#25213d]">
                        Description
                      </h2>
                      <p className="mt-3 leading-relaxed text-[#85829d]">
                        {selectedItem.description || "No description provided."}
                      </p>
                    </div>

                    <a
                      href={getMapUrl(selectedItem)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-block font-bold text-[#6954d1] hover:underline"
                    >
                      View Location on Map ↗
                    </a>

                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={handleMessageLender}
                        disabled={messageStarting}
                        className="w-full rounded-xl border border-[#6954d1] bg-[#f3f0ff] px-5 py-3.5 font-bold text-[#6954d1] transition hover:bg-[#e9e3ff] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {messageStarting
                          ? "Opening Conversation..."
                          : "✉ Message lender about this item"}
                      </button>

                      {messageStartError && (
                        <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                          {messageStartError}
                        </p>
                      )}
                    </div>

                    {/* Availability Calendar */}
                    <div className="mt-8 border-t border-[#e9e6f3] pt-6">
                      <div className="mb-3">
                        <label className="block font-bold text-[#45415f]">
                          Item availability
                        </label>
                        <p className="mt-2 text-sm text-[#85829d]">
                          Select the dates you are interested in.
                        </p>
                      </div>

                      <div className="relative inline-block">
                        <button
                          type="button"
                          onClick={() => setShowCalendar((prev) => !prev)}
                          className="flex items-center gap-3 rounded-xl border border-[#e5e2ee] bg-white px-4 py-3 text-sm font-bold text-[#6954d1] shadow-sm transition hover:border-[#8069df] hover:bg-[#f8f6ff]"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="21"
                            height="21"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="5" width="18" height="16" rx="2" />
                            <path d="M16 3v4M8 3v4M3 10h18" />
                            <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
                          </svg>
                          <span>Select Dates</span>
                          <span className="rounded-full bg-[#f3f0ff] px-2 py-1 text-xs">
                            {selectedDates.length}
                          </span>
                        </button>

                        {showCalendar && (
                          <div className="absolute left-0 top-full z-[1000] mt-3 w-[min(340px,calc(100vw-48px))] rounded-2xl border border-[#e9e6f3] bg-white p-4 shadow-xl">
                            <div className="mb-4 flex items-center justify-between">
                              <button
                                type="button"
                                onClick={handlePreviousMonth}
                                disabled={
                                  currentMonth.getFullYear() ===
                                    today.getFullYear() &&
                                  currentMonth.getMonth() === today.getMonth()
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e2ee] text-lg font-bold text-[#6954d1] hover:bg-[#f3f0ff] disabled:cursor-not-allowed disabled:opacity-30"
                                aria-label="Previous month"
                              >
                                ‹
                              </button>

                              <h2 className="text-sm font-extrabold text-[#25213d]">
                                {currentMonth.toLocaleDateString("en-IN", {
                                  month: "long",
                                  year: "numeric",
                                })}
                              </h2>

                              <button
                                type="button"
                                onClick={handleNextMonth}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e2ee] text-lg font-bold text-[#6954d1] hover:bg-[#f3f0ff]"
                                aria-label="Next month"
                              >
                                ›
                              </button>
                            </div>

                            <div className="mb-4 flex flex-wrap gap-3 text-xs font-semibold text-[#77758e]">
                              <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#c9f0d8]" />
                                Available
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#f6caca]" />
                                Blocked
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#d9ceff]" />
                                Selected
                              </div>
                            </div>

                            <div className="mb-2 grid grid-cols-7 gap-1 text-center">
                              {["M", "T", "W", "T", "F", "S", "S"].map(
                                (day, index) => (
                                  <div
                                    key={`${day}-${index}`}
                                    className="py-1 text-xs font-bold text-[#85829d]"
                                  >
                                    {day}
                                  </div>
                                )
                              )}
                            </div>

                            <div className="grid grid-cols-7 gap-1">
                              {calendarDays.map((date, index) => {
                                if (!date) {
                                  return (
                                    <div
                                      key={`empty-${index}`}
                                      className="aspect-square"
                                    />
                                  );
                                }

                                const dateKey = formatDateKey(date);
                                const isReserved =
                                  reservedDates.includes(dateKey);
                                const isBlocked =
                                  blockedDates.includes(dateKey) || isReserved;
                                const isSelected =
                                  selectedDates.includes(dateKey);
                                const isPast = date < today;

                                return (
                                  <button
                                    key={dateKey}
                                    type="button"
                                    disabled={isPast || isBlocked}
                                    onClick={() => handleDateClick(dateKey)}
                                    aria-label={`${dateKey} ${
                                      isReserved
                                        ? "reserved"
                                        : isBlocked
                                          ? "blocked"
                                          : isSelected
                                            ? "selected"
                                            : "available"
                                    }`}
                                    className={`aspect-square rounded-lg text-xs font-bold transition ${
                                      isPast
                                        ? "cursor-not-allowed bg-[#f0eef5] text-[#c4c1d0]"
                                        : isBlocked
                                          ? "cursor-not-allowed bg-[#f6caca] text-[#a83c3c]"
                                          : isSelected
                                            ? "bg-[#d9ceff] text-[#5843bb] ring-2 ring-[#8069df]"
                                            : "bg-[#c9f0d8] text-[#237447] hover:bg-[#aee5c3]"
                                    }`}
                                  >
                                    {date.getDate()}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="mt-4 rounded-xl bg-[#faf9ff] px-3 py-2 text-xs text-[#77758e]">
                              <strong className="text-[#6954d1]">
                                {selectedDates.length}
                              </strong>{" "}
                              {selectedDates.length === 1
                                ? "date selected"
                                : "dates selected"}
                            </div>

                            {selectedDates.length > 0 && (
                              <div className="mt-3 max-h-20 overflow-y-auto text-xs text-[#77758e]">
                                {selectedDates.map((date) => (
                                  <span
                                    key={date}
                                    className="mr-2 mb-2 inline-block rounded-lg bg-[#f0ecff] px-2 py-1 text-[#6954d1]"
                                  >
                                    {new Date(
                                      `${date}T00:00:00`
                                    ).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                ))}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => setShowCalendar(false)}
                              className="mt-3 w-full rounded-xl bg-[#6854cb] py-2.5 text-sm font-bold text-white transition hover:bg-[#5843bb]"
                            >
                              Done
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Booking Price Summary */}
                    <div className="mt-6 rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#85829d]">
                          Selected days
                        </span>
                        <span className="font-bold text-[#25213d]">
                          {selectedDates.length}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#85829d]">
                          Price per day
                        </span>
                        <span className="font-bold text-[#25213d]">
                          ₹{selectedItem.pricePerDay}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#e9e6f3] pt-4">
                        <span className="font-bold text-[#25213d]">
                          Total amount
                        </span>
                        <span className="text-xl font-extrabold text-[#6954d1]">
                          ₹{totalBookingAmount.toLocaleString("en-IN")}
                        </span>
                      </div>

                      {bookingError && (
                        <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                          {bookingError}
                        </p>
                      )}

                      {bookingMessage && (
                        <p className="mt-4 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                          {bookingMessage}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleRequestBooking}
                        disabled={
                          bookingLoading ||
                          selectedDates.length === 0 ||
                          profileLocationLoading
                        }
                        className="mt-5 w-full rounded-xl bg-[#6954d1] px-5 py-3.5 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {bookingLoading
                          ? "Sending Request..."
                          : "Request Booking"}
                      </button>

                      <p className="mt-3 text-center text-xs text-[#85829d]">
                        Your booking will remain pending until the lender
                        responds.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-10 border-t border-[#e9e6f3] pt-7">
                  <h2 className="text-xl font-bold text-[#25213d]">
                    Borrower Reviews
                  </h2>
                  <p className="mt-3 text-sm text-[#85829d]">
                    Reviews from borrowers who have rented this item.
                  </p>

                  {itemReviewsLoading ? (
                    <div className="mt-5 rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-5">
                      <p className="font-semibold text-[#85829d]">
                        Loading item reviews...
                      </p>
                    </div>
                  ) : itemReviewsError ? (
                    <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5">
                      <p className="font-semibold text-red-600">
                        {itemReviewsError}
                      </p>
                    </div>
                  ) : itemReviews.length === 0 ? (
                    <div className="mt-5 rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-5">
                      <p className="text-sm text-[#85829d]">
                        No reviews yet. Reviews will appear here after completed bookings.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {itemReviews.map((review) => (
                        <div
                          key={review._id}
                          className="rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-5"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="font-bold text-[#25213d]">
                                {review.borrower?.name || "Borrower"}
                              </p>
                              <p className="mt-1 text-xs text-[#85829d]">
                                {formatReviewDate(review.createdAt)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <span
                                    key={star}
                                    className={
                                      star <= review.rating
                                        ? "text-[#f5b301]"
                                        : "text-[#d7d3e6]"
                                    }
                                  >
                                    ★
                                  </span>
                                ))}
                              </div>
                              <span className="text-sm font-semibold text-[#6954d1]">
                                {review.rating}/5
                              </span>
                            </div>
                          </div>

                          <p className="mt-4 leading-relaxed text-[#55506f]">
                            {review.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                    DISCOVER
                  </p>
                  <h1 className="text-3xl font-extrabold tracking-tight text-[#25213d] md:text-4xl">
                    Find items to borrow
                  </h1>
                  <p className="mt-3 text-base text-[#85829d] md:text-lg">
                    Discover useful items near you.
                  </p>

                  {/* AI Smart Item Finder */}
                  <div className="mb-8 mt-6 rounded-2xl bg-[#f0ecff] p-5 md:p-6">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="text-2xl">✨</span>
                      <h2 className="text-lg font-bold text-[#25213d]">
                        AI Smart Item Finder
                      </h2>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#6954d1]">
                        AI
                      </span>
                    </div>

                    <p className="mb-4 text-sm text-[#85829d]">
                      Tell us what you're looking for. We'll help you find the
                      right item.
                    </p>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={aiQuery}
                        onChange={(e) => {
                          setAiQuery(e.target.value);
                          setAiError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !aiLoading) {
                            handleAiSearch();
                          }
                        }}
                        placeholder="e.g. I need a DSLR camera for 2 days under ₹1,000 per day..."
                        className="min-w-0 flex-1 rounded-xl border border-[#e9e6f3] bg-white px-4 py-3 text-sm outline-none focus:border-[#6954d1]"
                      />
                      <button
                        type="button"
                        onClick={handleAiSearch}
                        disabled={aiLoading}
                        className="rounded-xl bg-[#6954d1] px-6 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {aiLoading ? "Finding items..." : "Find with AI ✨"}
                      </button>
                    </div>

                    {aiError && (
                      <p className="mt-3 text-sm font-semibold text-red-500">
                        {aiError}
                      </p>
                    )}

                    {aiMessage && (
                      <div className="mt-4 rounded-xl bg-white p-4">
                        <p className="text-sm leading-relaxed text-[#25213d]">
                          {aiMessage}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-[#6954d1]">
                          {aiItems?.length || 0} matching items found
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Category Filter */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-[#25213d]">
                    Browse by category
                  </h2>
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="min-w-[200px] rounded-xl border border-[#e9e6f3] bg-white px-4 py-3 text-sm font-semibold text-[#25213d] outline-none transition focus:border-[#6954d1] focus:ring-2 focus:ring-[#6954d1]/10"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#25213d]">
                      {aiItems !== null ? "AI Matching Items" : "Available items"}
                    </h2>
                    <p className="mt-1 text-sm text-[#85829d]">
                      {filteredItems.length} items found
                    </p>
                  </div>
                </div>

                {loading ? (
                  <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                    <p className="font-semibold text-[#85829d]">
                      Loading available items...
                    </p>
                  </div>
                ) : error ? (
                  <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-5">
                    <p className="text-center font-semibold text-red-500">
                      {error}
                    </p>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-5 text-center">
                    <span className="mb-4 text-5xl">🔍</span>
                    <h3 className="text-xl font-bold text-[#25213d]">
                      No items found
                    </h3>
                    <p className="mt-2 text-sm text-[#85829d]">
                      Try another search or category.
                    </p>
                    {aiItems !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          setAiItems(null);
                          setAiMessage("");
                          setAiQuery("");
                        }}
                        className="mt-4 font-bold text-[#6954d1] hover:underline"
                      >
                        Show all available items
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredItems.map((item) => (
                      <div
                        key={item._id}
                        className="overflow-hidden rounded-2xl border border-[#e9e6f3] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div className="flex h-52 items-center justify-center bg-[#f0ecff]">
                          {item.images?.length > 0 ? (
                            <img
                              src={item.images[0]}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-5xl text-[#aaa6bc]">▤</span>
                          )}
                        </div>

                        <div className="p-5">
                          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#6954d1]">
                            {item.category?.name || "Other"}
                          </p>
                          <h3 className="text-lg font-bold text-[#25213d]">
                            {item.title}
                          </h3>
                          <p className="mt-3 text-sm text-[#85829d]">
                            📍 {item.location}
                          </p>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <p className="font-extrabold text-[#6954d1]">
                              ₹{item.pricePerDay}
                              <span className="text-xs font-medium text-[#85829d]">
                                {" "}/ day
                              </span>
                            </p>
                            <a
                              href={getMapUrl(item)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-bold text-[#6954d1] hover:underline"
                            >
                              View on Map ↗
                            </a>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleViewDetails(item)}
                            className="mt-5 w-full rounded-xl bg-[#6954d1] px-4 py-3 font-bold text-white transition hover:bg-[#5843bb]"
                          >
                            View Details →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )
          ) : activePage === "My Bookings" ? (
            <div>
              <div className="mb-8">
                <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                  YOUR RENTALS
                </p>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#25213d] md:text-4xl">
                  My Bookings
                </h1>
                <p className="mt-3 text-base text-[#85829d] md:text-lg">
                  Track your booking requests and complete payments after
                  approval.
                </p>
              </div>

              {paymentMessage && (
                <div className="mb-6 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                  {paymentMessage}
                </div>
              )}

              {bookingsLoading ? (
                <div className="flex min-h-[250px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                  <p className="font-semibold text-[#85829d]">
                    Loading your bookings...
                  </p>
                </div>
              ) : bookingsError ? (
                <div className="rounded-3xl border border-red-100 bg-white p-8 text-center">
                  <p className="font-semibold text-red-600">{bookingsError}</p>
                  <button
                    type="button"
                    onClick={fetchMyBookings}
                    className="mt-5 rounded-xl bg-[#6954d1] px-5 py-3 font-bold text-white hover:bg-[#5843bb]"
                  >
                    Try Again
                  </button>
                </div>
              ) : myBookings.length === 0 ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-5 text-center">
                  <span className="mb-4 text-5xl">▣</span>
                  <h2 className="text-xl font-bold text-[#25213d]">
                    No bookings yet
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#85829d]">
                    When you request to borrow an item, your booking details
                    and status will appear here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActivePage("Browse Items")}
                    className="mt-5 rounded-xl bg-[#6954d1] px-6 py-3 font-bold text-white hover:bg-[#5843bb]"
                  >
                    Browse Items
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {myBookings.map((booking) => {
                    const item = booking.item || {};
                    const canPay =
                      booking.status === "approved" &&
                      booking.paymentStatus === "pending";

                    return (
                      <div
                        key={booking._id}
                        className="overflow-hidden rounded-2xl border border-[#e9e6f3] bg-white p-5 shadow-sm md:p-6"
                      >
                        <div className="flex flex-col gap-5 sm:flex-row">
                          <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#f0ecff] sm:w-40">
                            {item.images?.length > 0 ? (
                              <img
                                src={item.images[0]}
                                alt={item.title || "Booked item"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-4xl text-[#aaa6bc]">
                                ▤
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <h2 className="text-xl font-bold text-[#25213d]">
                                  {item.title || "Item information unavailable"}
                                </h2>
                                <p className="mt-1 text-sm text-[#85829d]">
                                  Lender: {booking.lender?.name || "Lender"}
                                </p>
                              </div>
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getBookingStatusStyle(
                                  booking.status
                                )}`}
                              >
                                {booking.status || "pending"}
                              </span>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                              <div>
                                <p className="text-[#85829d]">Booking dates</p>
                                <p className="mt-1 font-semibold text-[#25213d]">
                                  {Array.isArray(booking.selectedDates) &&
                                  booking.selectedDates.length > 0
                                    ? booking.selectedDates
                                        .map(formatBookingDate)
                                        .join(", ")
                                    : "Dates unavailable"}
                                </p>
                              </div>
                              <div>
                                <p className="text-[#85829d]">Total amount</p>
                                <p className="mt-1 font-bold text-[#6954d1]">
                                  ₹
                                  {Number(
                                    booking.totalAmount || 0
                                  ).toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div>
                                <p className="text-[#85829d]">Payment status</p>
                                <p className="mt-1 font-semibold capitalize text-[#25213d]">
                                  {booking.paymentStatus || "pending"}
                                </p>
                              </div>
                              <div>
                                <p className="text-[#85829d]">Booking status</p>
                                <p className="mt-1 font-semibold capitalize text-[#25213d]">
                                  {booking.status || "pending"}
                                </p>
                              </div>
                            </div>

                            {canPay && booking.paymentDeadline && (
                              <p className="mt-4 rounded-xl bg-yellow-50 px-3 py-2 text-xs font-semibold text-yellow-800">
                                Complete your payment before{" "}
                                {formatPaymentDeadline(booking.paymentDeadline)}.
                              </p>
                            )}

                            {canPay && (
                              <button
                                type="button"
                                onClick={() => handleOpenPaymentModal(booking)}
                                className="mt-5 w-full rounded-xl bg-[#6954d1] px-5 py-3 font-bold text-white transition hover:bg-[#5843bb] sm:w-auto"
                              >
                                Pay Now →
                              </button>
                            )}

                            {booking.status === "pending" && (
                              <p className="mt-5 rounded-xl bg-yellow-50 px-3 py-3 text-sm font-semibold text-yellow-800">
                                Waiting for the lender to approve or reject your
                                request.
                              </p>
                            )}

                            {booking.status === "approved" &&
                              booking.paymentStatus === "paid" && (
                                <p className="mt-5 rounded-xl bg-green-50 px-3 py-3 text-sm font-semibold text-green-700">
                                  Payment completed successfully.
                                </p>
                              )}

                            {booking.status === "confirmed" && (
                              <p className="mt-5 rounded-xl bg-blue-50 px-3 py-3 text-sm font-semibold text-blue-700">
                                Your booking is confirmed.
                              </p>
                            )}

                            {booking.status === "rejected" && (
                              <p className="mt-5 rounded-xl bg-red-50 px-3 py-3 text-sm font-semibold text-red-600">
                                This booking request was rejected by the lender.
                                {booking.rejectionReason
                                  ? ` Reason: ${booking.rejectionReason}`
                                  : ""}
                              </p>
                            )}

                            {booking.status === "expired" && (
                              <p className="mt-5 rounded-xl bg-red-50 px-3 py-3 text-sm font-semibold text-red-600">
                                This booking has expired because payment was not
                                completed within the allowed time.
                              </p>
                            )}

                            {booking.status === "completed" && (
                              <div className="mt-5">
                                <p className="rounded-xl bg-purple-50 px-3 py-3 text-sm font-semibold text-purple-700">
                                  This booking has been completed.
                                </p>

                                <div className="mt-4 rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-4">
                                  <h3 className="text-sm font-bold text-[#25213d]">
                                    Review this item
                                  </h3>
                                  <p className="mt-1 text-xs text-[#85829d]">
                                    Share your experience to help other borrowers.
                                  </p>

                                  {reviewedBookingIds[booking._id] ? (
                                    <p className="mt-3 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                                      {itemReviewMessages[booking._id]?.text ||
                                        "You have already reviewed this item."}
                                    </p>
                                  ) : (
                                    <>
                                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[140px_1fr]">
                                        <label className="text-sm">
                                          <span className="mb-1 block font-semibold text-[#45415f]">
                                            Rating
                                          </span>
                                          <select
                                            value={itemReviewForms[booking._id]?.rating ?? 5}
                                            onChange={(e) =>
                                              handleItemReviewInputChange(
                                                booking._id,
                                                "rating",
                                                Number(e.target.value)
                                              )
                                            }
                                            className="w-full rounded-xl border border-[#e5e2ee] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#8069df]"
                                          >
                                            {[5, 4, 3, 2, 1].map((value) => (
                                              <option key={value} value={value}>
                                                {value} / 5
                                              </option>
                                            ))}
                                          </select>
                                        </label>

                                        <label className="text-sm">
                                          <span className="mb-1 block font-semibold text-[#45415f]">
                                            Review
                                          </span>
                                          <textarea
                                            value={itemReviewForms[booking._id]?.comment ?? ""}
                                            onChange={(e) =>
                                              handleItemReviewInputChange(
                                                booking._id,
                                                "comment",
                                                e.target.value
                                              )
                                            }
                                            rows={3}
                                            placeholder="How was the item and the rental experience?"
                                            className="w-full resize-none rounded-xl border border-[#e5e2ee] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#8069df]"
                                          />
                                        </label>
                                      </div>

                                      {itemReviewMessages[booking._id]?.text && (
                                        <p
                                          className={`mt-3 rounded-xl px-3 py-2 text-sm font-semibold ${
                                            itemReviewMessages[booking._id]?.type === "success"
                                              ? "bg-green-50 text-green-700"
                                              : "bg-red-50 text-red-600"
                                          }`}
                                        >
                                          {itemReviewMessages[booking._id].text}
                                        </p>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => handleSubmitItemReview(booking._id)}
                                        disabled={!!itemReviewSubmitting[booking._id]}
                                        className="mt-3 rounded-xl bg-[#6954d1] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                                      >
                                        {itemReviewSubmitting[booking._id]
                                          ? "Submitting..."
                                          : "Submit Item Review"}
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activePage === "Messages" ? (
            <Messages
              currentRole="borrower"
              initialConversationId={selectedConversationId}
            />
          ) : activePage === "Reviews & Trust" ? (
            <div>
              <div className="mb-8">
                <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                  YOUR REPUTATION
                </p>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#25213d] md:text-4xl">
                  Reviews & Trust
                </h1>
                <p className="mt-3 text-base text-[#85829d] md:text-lg">
                  See what lenders have said about you after completed
                  bookings.
                </p>
              </div>

              {reviewsLoading ? (
                <div className="flex min-h-[250px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                  <p className="font-semibold text-[#85829d]">
                    Loading your reviews...
                  </p>
                </div>
              ) : reviewsError ? (
                <div className="rounded-3xl border border-red-100 bg-white p-8 text-center">
                  <p className="font-semibold text-red-600">{reviewsError}</p>
                  <button
                    type="button"
                    onClick={() => setActivePage("Browse Items")}
                    className="mt-5 rounded-xl bg-[#6954d1] px-5 py-3 font-bold text-white hover:bg-[#5843bb]"
                  >
                    Back to Browse Items
                  </button>
                </div>
              ) : myReviews.length === 0 ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-5 text-center">
                  <span className="mb-4 text-5xl">⭐</span>
                  <h2 className="text-xl font-bold text-[#25213d]">
                    No reviews yet
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#85829d]">
                    Once a lender completes a booking and writes a review about
                    you, it will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-6 rounded-2xl border border-[#e9e6f3] bg-white p-6">
                    <p className="text-sm font-semibold text-[#85829d]">
                      Total reviews received
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-[#25213d]">
                      {myReviews.length}
                    </p>
                  </div>

                  <div className="space-y-5">
                    {myReviews.map((review) => (
                      <div
                        key={review._id}
                        className="rounded-2xl border border-[#e9e6f3] bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-base font-bold text-[#25213d]">
                              Review from {review.lender?.name || "Lender"}
                            </p>
                            <p className="mt-1 text-xs text-[#85829d]">
                              {formatReviewDate(review.createdAt)}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#f0ecff] px-3 py-1 text-xs font-bold text-[#6954d1]">
                            Lender review
                          </span>
                        </div>

                        <div
                          className="mt-4 flex items-center gap-1"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`text-2xl ${
                                star <= review.rating
                                  ? "text-[#e5a52b]"
                                  : "text-[#dedbe7]"
                              }`}
                            >
                              ★
                            </span>
                          ))}
                          <span className="ml-2 text-sm font-bold text-[#25213d]">
                            {review.rating}/5
                          </span>
                        </div>

                        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#66627d]">
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : activePage === "My Profile" ? (
            /* Borrower My Profile Page */
            <div className="mx-auto max-w-4xl">
              <div className="mb-8">
                <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                  ACCOUNT SETTINGS
                </p>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#25213d] md:text-4xl">
                  My Profile
                </h1>
                <p className="mt-3 text-base text-[#85829d] md:text-lg">
                  Manage your personal information, password and account role.
                </p>
              </div>

              {profileLoading ? (
                <div className="flex min-h-[220px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                  <p className="font-semibold text-[#85829d]">
                    Loading your profile...
                  </p>
                </div>
              ) : (
                <>
                  {profileError && (
                    <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                      {profileError}
                    </p>
                  )}

                  {profileMessage && (
                    <p className="mb-5 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                      {profileMessage}
                    </p>
                  )}

                  {/* Profile Information */}
                  <section className="mb-6 rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
                    <div className="mb-6">
                      <h2 className="text-xl font-extrabold text-[#25213d]">
                        Personal Information
                      </h2>
                      <p className="mt-2 text-sm text-[#85829d]">
                        Update the name and email address associated with your
                        account.
                      </p>
                    </div>

                    <form onSubmit={handleSaveProfile} className="space-y-5">
                      <div>
                        <label
                          htmlFor="borrower-profile-name"
                          className="mb-2 block text-sm font-bold text-[#25213d]"
                        >
                          Full Name
                        </label>
                        <input
                          id="borrower-profile-name"
                          type="text"
                          value={profileName}
                          onChange={(e) => {
                            setProfileName(e.target.value);
                            setProfileError("");
                            setProfileMessage("");
                          }}
                          required
                          className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm text-[#25213d] outline-none transition focus:border-[#6954d1]"
                          placeholder="Enter your name"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="borrower-profile-email"
                          className="mb-2 block text-sm font-bold text-[#25213d]"
                        >
                          Email Address
                        </label>
                        <input
                          id="borrower-profile-email"
                          type="email"
                          value={profileEmail}
                          onChange={(e) => {
                            setProfileEmail(e.target.value);
                            setProfileError("");
                            setProfileMessage("");
                          }}
                          required
                          className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm text-[#25213d] outline-none transition focus:border-[#6954d1]"
                          placeholder="Enter your email"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold text-[#25213d]">
                          Saved Pickup Location
                        </label>
                        <div className="flex flex-col gap-3 rounded-xl border border-[#e9e6f3] bg-[#faf9ff] p-4 sm:flex-row sm:items-center sm:justify-between">
                          <p className="min-w-0 text-sm leading-relaxed text-[#85829d]">
                            {borrowerLocation || "No pickup location saved yet."}
                          </p>
                          <button
                            type="button"
                            onClick={handleOpenLocationModal}
                            className="shrink-0 rounded-xl border border-[#6954d1] px-4 py-2.5 text-sm font-bold text-[#6954d1] transition hover:bg-[#f0ecff]"
                          >
                            {borrowerLocation ? "Edit Location" : "Add Location"}
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={profileSaving}
                          className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {profileSaving ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  </section>

                  {/* Change Password */}
                  <section className="mb-6 rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
                    <div className="mb-6">
                      <h2 className="text-xl font-extrabold text-[#25213d]">
                        Change Password
                      </h2>
                      <p className="mt-2 text-sm text-[#85829d]">
                        Choose a new password to keep your account secure.
                      </p>
                    </div>

                    {passwordError && (
                      <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                        {passwordError}
                      </p>
                    )}

                    {passwordMessage && (
                      <p className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                        {passwordMessage}
                      </p>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-5">
                      <div>
                        <label
                          htmlFor="borrower-current-password"
                          className="mb-2 block text-sm font-bold text-[#25213d]"
                        >
                          Current Password
                        </label>
                        <input
                          id="borrower-current-password"
                          type="password"
                          autoComplete="current-password"
                          value={currentPassword}
                          onChange={(e) => {
                            setCurrentPassword(e.target.value);
                            setPasswordError("");
                            setPasswordMessage("");
                          }}
                          required
                          className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm outline-none focus:border-[#6954d1]"
                          placeholder="Enter current password"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="borrower-new-password"
                          className="mb-2 block text-sm font-bold text-[#25213d]"
                        >
                          New Password
                        </label>
                        <input
                          id="borrower-new-password"
                          type="password"
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            setPasswordError("");
                            setPasswordMessage("");
                          }}
                          required
                          minLength={6}
                          className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm outline-none focus:border-[#6954d1]"
                          placeholder="Enter new password"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="borrower-confirm-password"
                          className="mb-2 block text-sm font-bold text-[#25213d]"
                        >
                          Confirm New Password
                        </label>
                        <input
                          id="borrower-confirm-password"
                          type="password"
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setPasswordError("");
                            setPasswordMessage("");
                          }}
                          required
                          minLength={6}
                          className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm outline-none focus:border-[#6954d1]"
                          placeholder="Confirm new password"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={passwordSaving}
                          className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {passwordSaving ? "Updating..." : "Update Password"}
                        </button>
                      </div>
                    </form>
                  </section>

                  {/* Switch Role */}
                  <section className="rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-xl font-extrabold text-[#25213d]">
                          Account Role
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                          You are currently using BorrowBetter as a Borrower.
                          You can use the same account as a Lender whenever you
                          want.
                        </p>
                        <span className="mt-4 inline-flex rounded-full bg-[#f0ecff] px-4 py-2 text-sm font-bold text-[#6954d1]">
                          Current role: Borrower
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleRoleSwitch}
                        disabled={switchingRole}
                        className="shrink-0 rounded-xl bg-[#6954d1] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {switchingRole
                          ? "Switching..."
                          : "Switch to Lender →"}
                      </button>
                    </div>

                    <p className="mt-5 rounded-xl bg-[#f8f6ff] px-4 py-3 text-xs leading-relaxed text-[#77758e]">
                      Switching roles will not create another account or
                      delete your borrower information, bookings or messages.
                      Your Admin account role is not changed by this option.
                    </p>
                  </section>
                </>
              )}
            </div>
          ) : (
            <div className="flex min-h-[350px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-5 text-center">
              <span className="mb-4 text-5xl">🚧</span>
              <h2 className="text-2xl font-bold text-[#25213d]">
                {activePage}
              </h2>
              <p className="mt-3 text-[#85829d]">
                We'll build this section next.
              </p>
              <button
                type="button"
                onClick={() => setActivePage("Browse Items")}
                className="mt-5 rounded-xl bg-[#6954d1] px-6 py-3 font-bold text-white hover:bg-[#5843bb]"
              >
                Browse Items
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default BorrowerHome;