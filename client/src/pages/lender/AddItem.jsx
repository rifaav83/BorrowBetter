
import { useEffect, useRef, useState } from "react";
import AddItemForm from "./components/AddItemForm";
import {
  defaultMapPosition,
  getToday,
} from "./utils/addItemUtils";

const today = getToday();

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
    <AddItemForm
      handleSubmit={handleSubmit}
      formData={formData}
      handleChange={handleChange}
      categories={categories}
      mapPosition={mapPosition}
      latitude={latitude}
      longitude={longitude}
      updateLocationFromCoordinates={getAddressFromCoordinates}
      handleCurrentLocation={handleCurrentLocation}
      locationLoading={locationLoading}
      imageInputRef={imageInputRef}
      images={images}
      handleImageChange={handleImageChange}
      imagePreviews={imagePreviews}
      blockedDates={blockedDates}
      setShowCalendar={setShowCalendar}
      showCalendar={showCalendar}
      currentMonth={currentMonth}
      handlePreviousMonth={handlePreviousMonth}
      handleNextMonth={handleNextMonth}
      calendarDays={calendarDays}
      today={today}
      handleDateClick={handleDateClick}
      loading={loading}
    />
  );
}

export default AddItem;
