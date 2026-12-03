
import { useEffect, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Format date as YYYY-MM-DD using local date values
const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Today's date without time
const today = new Date();
today.setHours(0, 0, 0, 0);

// Default map position (Kochi)
const defaultMapPosition = [9.9312, 76.2673];

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Handle clicks on the map
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      onMapClick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

// Update map position
function MapCenterUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 16);
    }
  }, [map, position]);

  return null;
}

function BorrowerHome() {
  const [activePage, setActivePage] = useState("Browse Items");
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  // Borrower reviews states
  const [myReviews, setMyReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");

  // Borrower calendar states
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDates, setSelectedDates] = useState([]);
  const [reservedDates, setReservedDates] = useState([]);

  // Borrower saved location states
  const [borrowerLocation, setBorrowerLocation] = useState("");
  const [borrowerLatitude, setBorrowerLatitude] = useState(null);
  const [borrowerLongitude, setBorrowerLongitude] = useState(null);
  const [borrowerMapPosition, setBorrowerMapPosition] = useState(
    defaultMapPosition
  );

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [profileLocationLoading, setProfileLocationLoading] = useState(true);
  const [locationSaving, setLocationSaving] = useState(false);
  const [locationSavedMessage, setLocationSavedMessage] = useState("");

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  // Booking states
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  // AI Smart Item Finder states
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [aiItems, setAiItems] = useState(null);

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

  // Fetch borrower's reviews when Reviews & Trust is opened
  useEffect(() => {
    if (activePage !== "Reviews & Trust") {
      return;
    }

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
          setReviewsError(
            error.message || "Unable to load your reviews."
          );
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

  // Fetch borrower's saved default location
  useEffect(() => {
    const fetchBorrowerLocation = async () => {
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

  // Fetch reserved dates whenever the selected item changes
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

  // Get readable address from latitude and longitude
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
        data.display_name ||
          `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
      );
    } catch (error) {
      console.error("Reverse geocoding error:", error);

      setBorrowerLocation(
        `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
      );

      setLocationError(
        "Could not retrieve the address. You can edit the address manually."
      );
    } finally {
      setLocationLoading(false);
    }
  };

  // Select location by clicking on the map
  const handleBorrowerMapClick = (latitude, longitude) => {
    getAddressFromCoordinates(latitude, longitude);
  };

  // Use the borrower's current location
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
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Open Add Location popup
  const handleOpenLocationModal = () => {
    setLocationError("");
    setLocationSavedMessage("");
    setShowLocationModal(true);
  };

  // Save borrower's default location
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

  // Get unique categories
  const categories = [
    "All",
    ...new Set(
      items.map((item) => item.category?.name).filter(Boolean)
    ),
  ];

  // Show AI results when available, otherwise show all items
  const displayedItems = aiItems !== null ? aiItems : items;

  // Search and category filtering
  const filteredItems = displayedItems.filter((item) => {
    const categoryName = item.category?.name || "";

    const matchesSearch = [
      item.title,
      categoryName,
      item.location,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      categoryName === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Reset AI results when normal search or category changes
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

  // Open selected item's details and reset its selections
  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setSelectedDates([]);
    setShowCalendar(false);
    setBookingMessage("");
    setBookingError("");

    setCurrentMonth(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );
  };

  // Google Maps link
  const getMapUrl = (item) => {
    if (item.latitude != null && item.longitude != null) {
      return `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
    }

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      item.location || ""
    )}`;
  };

  // Get blocked dates from selected item
  const blockedDates = Array.isArray(selectedItem?.blockedDates)
    ? selectedItem.blockedDates
    : [];

  // Select or deselect an individual available date
  const handleDateClick = (dateKey) => {
    if (blockedDates.includes(dateKey) || reservedDates.includes(dateKey)) {
      return;
    }

    setSelectedDates((prevDates) => {
      if (prevDates.includes(dateKey)) {
        return prevDates.filter((date) => date !== dateKey);
      }

      return [...prevDates, dateKey].sort();
    });
  };

  // Send booking request to the backend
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
        headers: {
          "Content-Type": "application/json",
        },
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

  // Previous month
  const handlePreviousMonth = () => {
    setCurrentMonth((prevMonth) =>
      new Date(
        prevMonth.getFullYear(),
        prevMonth.getMonth() - 1,
        1
      )
    );
  };

  // Next month
  const handleNextMonth = () => {
    setCurrentMonth((prevMonth) =>
      new Date(
        prevMonth.getFullYear(),
        prevMonth.getMonth() + 1,
        1
      )
    );
  };

  // Create calendar days, starting Monday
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

  // Calculate total booking amount
  const totalBookingAmount =
    selectedDates.length * (selectedItem?.pricePerDay || 0);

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
          <h3 className="font-bold text-[#25213d]">
            Need a hand?
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
            Discover useful items and rent them easily with BorrowBetter.
          </p>
        </div>

      </aside>

      {/* Main Content - Scrollable */}
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">

        {/* Top Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e9e6f3] bg-white px-5 py-5 md:px-8">

          <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#e9e6f3] bg-[#f9f8fc] px-4 py-3 md:max-w-xl">
            <span className="mr-3 text-lg text-[#85829d]">
              ⌕
            </span>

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
                    {borrowerLocation ? "Your Pickup Location" : "Add Your Location"}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                    Select your location on the map or use your current location.
                    The lender will be able to see this location when you send a booking request.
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
                  style={{
                    height: "320px",
                    width: "100%",
                    zIndex: 0,
                  }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <MapClickHandler
                    onMapClick={handleBorrowerMapClick}
                  />

                  <MapCenterUpdater
                    position={borrowerMapPosition}
                  />

                  {borrowerLatitude !== null &&
                    borrowerLongitude !== null && (
                      <Marker
                        position={[
                          borrowerLatitude,
                          borrowerLongitude,
                        ]}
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

                  {/* Item Image */}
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

                  {/* Item Information */}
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
                        {selectedItem.lender?.name || "Lender information unavailable"}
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

                    {/* Borrower Availability Calendar */}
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

                        {/* Small Calendar Icon Button */}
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

                        {/* Calendar Popup */}
                        {showCalendar && (
                          <div className="absolute left-0 top-full z-[1000] mt-3 w-[min(340px,calc(100vw-48px))] rounded-2xl border border-[#e9e6f3] bg-white p-4 shadow-xl">

                            {/* Calendar Header */}
                            <div className="mb-4 flex items-center justify-between">

                              <button
                                type="button"
                                onClick={handlePreviousMonth}
                                disabled={
                                  currentMonth.getFullYear() === today.getFullYear() &&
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

                            {/* Calendar Legend */}
                            <div className="mb-4 flex flex-wrap gap-3 text-xs font-semibold text-[#77758e]">

                              <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#c9f0d8]"></span>
                                Available
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#f6caca]"></span>
                                Blocked
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#d9ceff]"></span>
                                Selected
                              </div>

                            </div>

                            {/* Weekday Names */}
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

                            {/* Calendar Dates */}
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
                                const isReserved = reservedDates.includes(dateKey);
                                const isBlocked =
                                  blockedDates.includes(dateKey) || isReserved;
                                const isSelected = selectedDates.includes(dateKey);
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

                            {/* Selected Dates Count */}
                            <div className="mt-4 rounded-xl bg-[#faf9ff] px-3 py-2 text-xs text-[#77758e]">
                              <strong className="text-[#6954d1]">
                                {selectedDates.length}
                              </strong>{" "}
                              {selectedDates.length === 1
                                ? "date selected"
                                : "dates selected"}
                            </div>

                            {/* Selected Dates List */}
                            {selectedDates.length > 0 && (
                              <div className="mt-3 max-h-20 overflow-y-auto text-xs text-[#77758e]">
                                {selectedDates.map((date) => (
                                  <span
                                    key={date}
                                    className="mr-2 mb-2 inline-block rounded-lg bg-[#f0ecff] px-2 py-1 text-[#6954d1]"
                                  >
                                    {new Date(`${date}T00:00:00`).toLocaleDateString(
                                      "en-IN",
                                      {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      }
                                    )}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Close Button */}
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

                    {/* Booking Price Summary and Request Button */}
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
                        {bookingLoading ? "Sending Request..." : "Request Booking"}
                      </button>

                      <p className="mt-3 text-center text-xs text-[#85829d]">
                        Your booking will remain pending until the lender responds.
                      </p>
                    </div>

                  </div>

                </div>

                {/* Borrower Reviews */}
                <div className="mt-10 border-t border-[#e9e6f3] pt-7">
                  <h2 className="text-xl font-bold text-[#25213d]">
                    Borrower Reviews
                  </h2>

                  <p className="mt-3 text-sm text-[#85829d]">
                    Reviews from borrowers who have rented this item will appear here.
                  </p>
                </div>

              </div>

            ) : (

              <>

                {/* Heading */}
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
                      Tell us what you're looking for. We'll help you find the right item.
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

                {/* Items Heading */}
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

                {/* Loading */}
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

                  /* Item Cards */
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">

                    {filteredItems.map((item) => (

                      <div
                        key={item._id}
                        className="overflow-hidden rounded-2xl border border-[#e9e6f3] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                      >

                        {/* Item Image */}
                        <div className="flex h-52 items-center justify-center bg-[#f0ecff]">
                          {item.images?.length > 0 ? (
                            <img
                              src={item.images[0]}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-5xl text-[#aaa6bc]">
                              ▤
                            </span>
                          )}
                        </div>

                        {/* Item Details */}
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
                                {" "} / day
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

          ) : activePage === "Reviews & Trust" ? (

            /* Reviews & Trust Page */
            <div>
              <div className="mb-8">
                <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                  YOUR REPUTATION
                </p>

                <h1 className="text-3xl font-extrabold tracking-tight text-[#25213d] md:text-4xl">
                  Reviews & Trust
                </h1>

                <p className="mt-3 text-base text-[#85829d] md:text-lg">
                  See what lenders have said about you after completed bookings.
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
                  <p className="font-semibold text-red-600">
                    {reviewsError}
                  </p>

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
                    Once a lender completes a booking and writes a review about you,
                    it will appear here.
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

          ) : (

            /* Other Sections - To Be Built */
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
