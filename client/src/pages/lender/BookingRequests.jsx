
import { useEffect, useState } from "react";
import BookingRequestCard from "./components/BookingRequestCard";

function BookingRequests() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingBookingId, setProcessingBookingId] = useState(null);
  const [actionError, setActionError] = useState("");

  // Borrower review history for each booking
  const [borrowerReviews, setBorrowerReviews] = useState({});
  const [reviewLoading, setReviewLoading] = useState({});

  // Review form state for each booking
  const [reviewForms, setReviewForms] = useState({});
  const [reviewSubmitting, setReviewSubmitting] = useState({});
  const [reviewSubmitErrors, setReviewSubmitErrors] = useState({});

  // Fetch previous reviews for a booking's borrower
  const fetchBorrowerReviews = async (bookingId) => {
    try {
      setReviewLoading((prev) => ({
        ...prev,
        [bookingId]: true,
      }));

      const response = await fetch(
        `http://localhost:5000/api/reviews/booking/${bookingId}/borrower-reviews`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch borrower reviews"
        );
      }

      setBorrowerReviews((prev) => ({
        ...prev,
        [bookingId]: {
          reviews: data.reviews || [],
          error: "",
        },
      }));
    } catch (error) {
      setBorrowerReviews((prev) => ({
        ...prev,
        [bookingId]: {
          reviews: [],
          error: error.message,
        },
      }));
    } finally {
      setReviewLoading((prev) => ({
        ...prev,
        [bookingId]: false,
      }));
    }
  };

  // Fetch booking requests received by the lender
  const fetchBookings = async () => {
    try {
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/bookings/lender",
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch booking requests"
        );
      }

      const bookingList = data.bookings || [];

      setBookings(bookingList);

      // Fetch review history for each borrower
      await Promise.all(
        bookingList.map((booking) =>
          fetchBorrowerReviews(booking._id)
        )
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Format selected dates without timezone shifting
  const formatDate = (dateString) => {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-");

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Format booking creation date
  const formatCreatedDate = (dateString) => {
    if (!dateString) return "";

    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Format review creation date
  const formatReviewDate = (dateString) => {
    if (!dateString) return "";

    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get Google Maps link for the borrower's booking location
  const getBorrowerMapUrl = (booking) => {
    const hasCoordinates =
      booking.borrowerLatitude !== null &&
      booking.borrowerLatitude !== undefined &&
      booking.borrowerLatitude !== "" &&
      booking.borrowerLongitude !== null &&
      booking.borrowerLongitude !== undefined &&
      booking.borrowerLongitude !== "" &&
      Number.isFinite(Number(booking.borrowerLatitude)) &&
      Number.isFinite(Number(booking.borrowerLongitude));

    if (hasCoordinates) {
      return `https://www.google.com/maps?q=${booking.borrowerLatitude},${booking.borrowerLongitude}`;
    }

    if (booking.borrowerLocation) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        booking.borrowerLocation
      )}`;
    }

    return null;
  };

  // Approve a booking request
  const handleApprove = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this booking request? Other pending requests with overlapping dates for this item will be automatically rejected."
    );

    if (!confirmed) return;

    try {
      setProcessingBookingId(bookingId);
      setActionError("");

      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/approve`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to approve booking"
        );
      }

      await fetchBookings();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setProcessingBookingId(null);
    }
  };

  // Reject a booking request
  const handleReject = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this booking request?"
    );

    if (!confirmed) return;

    try {
      setProcessingBookingId(bookingId);
      setActionError("");

      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/reject`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to reject booking"
        );
      }

      await fetchBookings();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setProcessingBookingId(null);
    }
  };

  // Mark a paid and confirmed booking as completed
  const handleComplete = async (bookingId) => {
    const confirmed = window.confirm(
      "Have you received the borrowed item back from the borrower? Only mark this booking as completed after the item has been returned."
    );

    if (!confirmed) return;

    try {
      setProcessingBookingId(bookingId);
      setActionError("");

      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/complete`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to complete booking"
        );
      }

      await fetchBookings();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setProcessingBookingId(null);
    }
  };

  // Update a review form field
  const handleReviewFormChange = (bookingId, field, value) => {
    setReviewForms((prev) => ({
      ...prev,
      [bookingId]: {
        rating: prev[bookingId]?.rating ?? 5,
        comment: prev[bookingId]?.comment ?? "",
        [field]: value,
      },
    }));

    setReviewSubmitErrors((prev) => ({
      ...prev,
      [bookingId]: "",
    }));
  };

  // Submit a review for a completed booking
  const handleSubmitReview = async (bookingId) => {
    const form = reviewForms[bookingId] || {
      rating: 5,
      comment: "",
    };

    const comment = form.comment.trim();

    if (!comment) {
      setReviewSubmitErrors((prev) => ({
        ...prev,
        [bookingId]: "Please write a comment before submitting your review.",
      }));
      return;
    }

    try {
      setReviewSubmitting((prev) => ({
        ...prev,
        [bookingId]: true,
      }));

      setReviewSubmitErrors((prev) => ({
        ...prev,
        [bookingId]: "",
      }));

      const response = await fetch(
        "http://localhost:5000/api/reviews",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bookingId,
            rating: Number(form.rating),
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit review"
        );
      }

      // Clear the form after successful submission
      setReviewForms((prev) => ({
        ...prev,
        [bookingId]: {
          rating: 5,
          comment: "",
        },
      }));

      // Refresh review history so the submitted review appears
      await fetchBorrowerReviews(bookingId);
    } catch (error) {
      setReviewSubmitErrors((prev) => ({
        ...prev,
        [bookingId]: error.message,
      }));
    } finally {
      setReviewSubmitting((prev) => ({
        ...prev,
        [bookingId]: false,
      }));
    }
  };

  // Check whether a review already exists for this booking
  const hasReviewForBooking = (reviews, bookingId) => {
    return reviews.some((review) => {
      const reviewBookingId =
        review.booking?._id || review.booking;

      return String(reviewBookingId) === String(bookingId);
    });
  };

  // Status badge styling
  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-700";

      case "approved":
        return "bg-blue-100 text-blue-700";

      case "confirmed":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      case "expired":
        return "bg-gray-100 text-gray-700";

      case "cancelled":
        return "bg-gray-100 text-gray-700";

      case "completed":
        return "bg-purple-100 text-purple-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div>
      {/* Page Heading */}
      <div className="mb-8">
        <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
          LENDER WORKSPACE
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight text-[#25213d]">
          Booking Requests
        </h1>

        <p className="mt-3 text-lg text-[#85829d]">
          Manage borrowing requests received for your listed items.
        </p>
      </div>

      {/* Booking Count */}
      {!loading && !error && (
        <div className="mb-6 flex flex-wrap gap-3">
          <div className="rounded-2xl border border-[#e9e6f3] bg-white px-5 py-4 shadow-sm">
            <p className="text-sm font-medium text-[#85829d]">
              Total Requests
            </p>

            <p className="mt-1 text-2xl font-extrabold text-[#25213d]">
              {bookings.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e9e6f3] bg-white px-5 py-4 shadow-sm">
            <p className="text-sm font-medium text-[#85829d]">
              Pending Requests
            </p>

            <p className="mt-1 text-2xl font-extrabold text-amber-600">
              {bookings.filter(
                (booking) => booking.status === "pending"
              ).length}
            </p>
          </div>
        </div>
      )}

      {/* Action Error */}
      {actionError && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
          {actionError}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
          <p className="text-lg font-semibold text-[#85829d]">
            Loading booking requests...
          </p>
        </div>
      ) : error ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6 text-center">
          <p className="font-semibold text-red-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchBookings();
            }}
            className="mt-5 rounded-xl bg-[#6854cb] px-6 py-3 font-bold text-white transition hover:bg-[#5843bb]"
          >
            Try Again
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex min-h-[330px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6 py-12 text-center">
          <div className="mb-5 text-5xl text-[#85829d]">
            ▣
          </div>

          <h2 className="text-xl font-bold text-[#25213d]">
            No booking requests yet
          </h2>

          <p className="mt-3 max-w-md text-[#85829d]">
            When borrowers request to book your items, their requests will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const item = booking.item;
            const borrower = booking.borrower;

            const isProcessing =
              processingBookingId === booking._id;

            const borrowerMapUrl =
              getBorrowerMapUrl(booking);

            const reviewInfo =
              borrowerReviews[booking._id] || {
                reviews: [],
                error: "",
              };

            const reviews = reviewInfo.reviews || [];

            const alreadyReviewed = hasReviewForBooking(
              reviews,
              booking._id
            );

            const currentReviewForm = reviewForms[booking._id] || {
              rating: 5,
              comment: "",
            };

            return (
              <BookingRequestCard
                key={booking._id}
                booking={booking}
                item={item}
                borrower={borrower}
                isProcessing={isProcessing}
                borrowerMapUrl={borrowerMapUrl}
                reviewInfo={reviewInfo}
                reviews={reviews}
                reviewLoading={reviewLoading}
                reviewSubmitting={reviewSubmitting}
                reviewSubmitErrors={reviewSubmitErrors}
                currentReviewForm={currentReviewForm}
                alreadyReviewed={alreadyReviewed}
                formatDate={formatDate}
                formatCreatedDate={formatCreatedDate}
                formatReviewDate={formatReviewDate}
                getStatusStyle={getStatusStyle}
                fetchBorrowerReviews={fetchBorrowerReviews}
                handleReviewFormChange={handleReviewFormChange}
                handleSubmitReview={handleSubmitReview}
                handleApprove={handleApprove}
                handleReject={handleReject}
                handleComplete={handleComplete}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BookingRequests;
