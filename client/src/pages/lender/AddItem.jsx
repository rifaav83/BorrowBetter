
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
}from "react-leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Fix Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const defaultMapPosition = [9.9312, 76.2673];

// Format a date as YYYY-MM-DD using local date values
const formatDateKey = (date) =>{
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Get today's date without time
const today = new Date();
today.setHours(0, 0, 0, 0);

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function MapCenterUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    map.setView(position, 16);
  }, [position, map]);

  return null;
}

function AddItem() {
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    pricePerDay: "",
    location: "",
    description: "",
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [mapPosition, setMapPosition] = useState(defaultMapPosition);
  const [locationLoading, setLocationLoading] = useState(false);

  // Calendar states
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [blockedDates, setBlockedDates] = useState([]);

  const imageInputRef = useRef(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/categories"
        );

        const data = await response.json();

        if (data.success) {
          setCategories(data.categories);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  // Create image previews whenever selected images change
  useEffect(() => {
    const previews = images.map((image) => ({
      url: URL.createObjectURL(image),
    }));

    setImagePreviews(previews);

    return () => {
      previews.forEach((preview) =>
        URL.revokeObjectURL(preview.url)
      );
    };
  }, [images]);

  // Convert coordinates into a readable address
  const getAddressFromCoordinates = async (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
    setMapPosition([lat, lng]);
    setLocationLoading(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      );

      if (!response.ok) {
        throw new Error("Unable to find the address.");
      }

      const data = await response.json();

      const address =
        data.display_name ||
        `Selected location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;

      setFormData((prevData) => ({
        ...prevData,
        location: address,
      }));
    } catch (error) {
      console.error("Address lookup error:", error);

      setFormData((prevData) => ({
        ...prevData,
        location: `Selected location (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
      }));

      alert(
        "Location coordinates selected, but the address could not be found. You can enter the pickup address manually."
      );
    } finally {
      setLocationLoading(false);
    }
  };

  // Get the lender's current location
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Your browser does not support location services.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        getAddressFromCoordinates(lat, lng);
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === error.PERMISSION_DENIED) {
          alert(
            "Location permission denied. Please allow location access in your browser."
          );
        } else {
          alert(
            "Unable to get your current location. Please try again or select a location on the map."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Handle normal form inputs
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    if (name === "location") {
      setLatitude(null);
      setLongitude(null);
    }
  };

  // Handle image selection
  const handleImageChange = (event) => {
    const selectedImages = Array.from(event.target.files);

    if (selectedImages.length === 0) {
      return;
    }

    const totalImages = images.length + selectedImages.length;

    if (totalImages > 5) {
      alert("You can upload a maximum of 5 images.");
      event.target.value = "";
      return;
    }

    setImages((prevImages) => [
      ...prevImages,
      ...selectedImages,
    ]);

    event.target.value = "";
  };

  // Toggle a date between available and blocked
  const handleDateClick = (dateKey) => {
    setBlockedDates((prevDates) => {
      if (prevDates.includes(dateKey)) {
        return prevDates.filter((date) => date !== dateKey);
      }

      return [...prevDates, dateKey].sort();
    });
  };

  // Move to the previous month
  const handlePreviousMonth = () => {
    setCurrentMonth((prevMonth) =>
      new Date(
        prevMonth.getFullYear(),
        prevMonth.getMonth() - 1,
        1
      )
    );
  };

  // Move to the next month
  const handleNextMonth = () => {
    setCurrentMonth((prevMonth) =>
      new Date(
        prevMonth.getFullYear(),
        prevMonth.getMonth() + 1,
        1
      )
    );
  };

  // Create the calendar days
  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Monday is the first day of the calendar week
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

  // Submit item
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (images.length === 0) {
      alert("Please select at least one item photo.");
      return;
    }

    const submitData = new FormData();

    submitData.append("title", formData.title);
    submitData.append("category", formData.category);
    submitData.append("pricePerDay", formData.pricePerDay);
    submitData.append("location", formData.location);
    submitData.append("latitude", latitude ?? "");
    submitData.append("longitude", longitude ?? "");
    submitData.append("description", formData.description);

    // Send lender-blocked dates to the backend
    submitData.append(
      "blockedDates",
      JSON.stringify(blockedDates)
    );

    images.forEach((image) => {
      submitData.append("images", image);
    });

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/items",
        {
          method: "POST",
          credentials: "include",
          body: submitData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to publish item."
        );
      }

      alert("Item published successfully!");

      setFormData({
        title: "",
        category: "",
        pricePerDay: "",
        location: "",
        description: "",
      });

      setImages([]);
      setBlockedDates([]);
      setShowCalendar(false);
      setCurrentMonth(
        new Date(today.getFullYear(), today.getMonth(), 1)
      );

      setLatitude(null);
      setLongitude(null);
      setMapPosition(defaultMapPosition);

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Error publishing item:", error);

      alert(
        error.message ||
          "Something went wrong while publishing the item."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f6fc] px-6 py-10 md:px-10">

      {/* Page Heading */}
      <div className="mb-8">
        <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
          START SHARING
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight text-[#25213d]">
          List a new item
        </h1>

        <p className="mt-3 text-lg text-[#85829d]">
          Add accurate details so borrowers know exactly what they are renting.
        </p>
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-5xl rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8"
      >

        {/* Item Name */}
        <div className="mb-6">
          <label className="mb-2 block font-bold text-[#45415f]">
            Item name <span className="text-red-500">*</span>
          </label>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="e.g. Sony mirrorless camera"
            className="w-full rounded-2xl border border-[#e5e2ee] px-4 py-4 text-[#25213d] outline-none transition focus:border-[#8069df]"
          />
        </div>

        {/* Category and Rental Price */}
        <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">

          <div>
            <label className="mb-2 block font-bold text-[#45415f]">
              Category <span className="text-red-500">*</span>
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-[#e5e2ee] px-4 py-4 text-[#25213d] outline-none transition focus:border-[#8069df]"
            >
              <option value="" disabled>
                Select category
              </option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-bold text-[#45415f]">
              Rental price per day (₹) <span className="text-red-500">*</span>
            </label>

            <input
              type="number"
              name="pricePerDay"
              value={formData.pricePerDay}
              onChange={handleChange}
              min="1"
              required
              placeholder="e.g. 500"
              className="w-full rounded-2xl border border-[#e5e2ee] px-4 py-4 text-[#25213d] outline-none transition focus:border-[#8069df]"
            />
          </div>

        </div>

        {/* Pickup Location */}
        <div className="mb-6">
          <label className="mb-2 block font-bold text-[#45415f]">
            Pickup location <span className="text-red-500">*</span>
          </label>

          <p className="mb-3 text-sm text-[#85829d]">
            Use your current location or select the pickup point directly on the map.
          </p>

          {/* Current Location Button */}
          <button
            type="button"
            onClick={handleCurrentLocation}
            disabled={locationLoading}
            className="mb-4 flex items-center gap-2 rounded-xl bg-[#6854cb] px-5 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>◎</span>
            {locationLoading
              ? "Getting location..."
              : "Use My Current Location"}
          </button>

          {/* Map */}
          <div className="mb-4 overflow-hidden rounded-2xl border border-[#e5e2ee]">
            <MapContainer
              center={mapPosition}
              zoom={8}
              scrollWheelZoom={true}
              style={{ height: "360px", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapCenterUpdater position={mapPosition} />

              <MapClickHandler
                onLocationSelect={getAddressFromCoordinates}
              />

              {latitude !== null && longitude !== null && (
                <Marker position={[latitude, longitude]} />
              )}
            </MapContainer>
          </div>

          <p className="mb-4 text-xs text-[#85829d]">
            Click on the map to select your item's pickup location.
            Map data © OpenStreetMap contributors.
          </p>

          {/* Selected Coordinates */}
          {latitude !== null && longitude !== null && (
            <p className="mb-4 rounded-xl bg-[#f3f0ff] px-4 py-3 text-sm text-[#6954d1]">
              <strong>Selected coordinates:</strong>{" "}
              {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </p>
          )}

          {/* Manual / Automatically Found Address */}
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            placeholder="e.g. Kochi, Kerala"
            className="w-full rounded-2xl border border-[#e5e2ee] px-4 py-4 text-[#25213d] outline-none transition focus:border-[#8069df]"
          />
        </div>

        {/* Description */}
        <div className="mb-6">
          <label className="mb-2 block font-bold text-[#45415f]">
            Description <span className="text-red-500">*</span>
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            required
            placeholder="Describe your item, its condition, and any important details..."
            className="w-full resize-none rounded-2xl border border-[#e5e2ee] px-4 py-4 text-[#25213d] outline-none transition focus:border-[#8069df]"
          />
        </div>

        {/* Item Photos */}
        <div className="mb-8">
          <label className="mb-2 block font-bold text-[#45415f]">
            Item photos <span className="text-red-500">*</span>
          </label>

          {/* Hidden File Input */}
          <input
            ref={imageInputRef}
            type="file"
            name="images"
            accept=".jpg,.jpeg,.png,.webp"
            multiple
            onChange={handleImageChange}
            className="hidden"
          />

          {/* Image Gallery Box */}
          <div className="rounded-3xl border-2 border-dashed border-[#cfc3f5] bg-[#faf9ff] p-4">

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">

              {/* Add Image Tile */}
              {images.length < 5 && (
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#b9a9ee] bg-white text-[#6954d1] transition hover:border-[#8069df] hover:bg-[#f3f0ff]"
                >
                  <span className="text-4xl font-light">+</span>

                  <span className="mt-2 text-sm font-bold">
                    Add Image
                  </span>
                </button>
              )}

              {/* Selected Image Previews */}
              {imagePreviews.map((preview, index) => (
                <div
                  key={preview.url}
                  className="aspect-square overflow-hidden rounded-2xl border border-[#e9e6f3] shadow-sm"
                >
                  <img
                    src={preview.url}
                    alt={`Selected item ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}

            </div>
          </div>
        </div>

        {/* Availability Calendar - Small Icon and Popup */}
        <div className="mb-8">
          <div className="mb-3">
            <label className="block font-bold text-[#45415f]">
              Item availability
            </label>

            <p className="mt-2 text-sm text-[#85829d]">
              Select the dates when your item will not be available for borrowing.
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

              <span>Manage Availability</span>

              <span className="rounded-full bg-[#f3f0ff] px-2 py-1 text-xs">
                {blockedDates.length}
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
                <div className="mb-4 flex flex-wrap gap-4 text-xs font-semibold text-[#77758e]">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#c9f0d8]"></span>
                    Available
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f6caca]"></span>
                    Blocked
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
                    const isBlocked = blockedDates.includes(dateKey);
                    const isPast = date < today;

                    return (
                      <button
                        key={dateKey}
                        type="button"
                        disabled={isPast}
                        onClick={() => handleDateClick(dateKey)}
                        aria-label={`${dateKey} ${
                          isBlocked ? "blocked" : "available"
                        }`}
                        className={`aspect-square rounded-lg text-xs font-bold transition ${
                          isPast
                            ? "cursor-not-allowed bg-[#f0eef5] text-[#c4c1d0]"
                            : isBlocked
                              ? "bg-[#f6caca] text-[#a83c3c] hover:bg-[#efb4b4]"
                              : "bg-[#c9f0d8] text-[#237447] hover:bg-[#aee5c3]"
                        }`}
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}

                </div>

                {/* Blocked Dates Count */}
                <div className="mt-4 rounded-xl bg-[#faf9ff] px-3 py-2 text-xs text-[#77758e]">
                  <strong className="text-[#a83c3c]">
                    {blockedDates.length}
                  </strong>{" "}
                  {blockedDates.length === 1
                    ? "date blocked"
                    : "dates blocked"}
                </div>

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

        {/* Submit Button */}
        <div className="flex justify-end border-t border-[#eeeaf5] pt-6">
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-[#6854cb] px-9 py-4 font-bold text-white shadow-lg shadow-[#6854cb]/10 transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Publishing..." : "Publish Item"}
          </button>
        </div>

      </form>
    </div>
  );
}

export default AddItem;              

