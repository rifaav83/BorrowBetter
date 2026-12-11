export const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

export const defaultMapPosition = [9.9312, 76.2673];

export const formatReviewDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatBookingDate = (dateValue) => {
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatPaymentDeadline = (dateValue) => {
  if (!dateValue) return "Not available";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const getBookingStatusStyle = (status) => {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "confirmed":
      return "bg-blue-100 text-blue-700";
    case "rejected":
      return "bg-red-100 text-red-600";
    case "expired":
      return "bg-red-100 text-red-600";
    case "cancelled":
      return "bg-gray-100 text-gray-600";
    case "completed":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-yellow-100 text-yellow-800";
  }
};

export const getMapUrl = (item) => {
  if (item?.latitude != null && item?.longitude != null) {
    return `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item?.location || "")}`;
};

export const loadCashfreeSDK = () => {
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
