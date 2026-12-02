
import { useEffect, useState } from "react";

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
              borrowerReviews[booking._id];

            const reviews = reviewInfo?.reviews || [];

            const alreadyReviewed = hasReviewForBooking(
              reviews,
              booking._id
            );

            const currentReviewForm = reviewForms[booking._id] || {
              rating: 5,
              comment: "",
            };

            return (
              <div
                key={booking._id}
                className="overflow-hidden rounded-3xl border border-[#e9e6f3] bg-white shadow-sm"
              >
                <div className="p-6">
                  {/* Top Section */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#85829d]">
                        Booking request
                      </p>

                      <h2 className="mt-1 text-xl font-extrabold text-[#25213d]">
                        {item?.title || "Item unavailable"}
                      </h2>

                      <p className="mt-2 text-sm text-[#85829d]">
                        Requested on: {formatCreatedDate(booking.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${getStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {/* Item and Borrower Details */}
                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Item Details */}
                    <div className="flex gap-4">
                      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#f0ecff]">
                        {item?.images?.length > 0 ? (
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-3xl text-[#85829d]">
                            ▤
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[#25213d]">
                          Item details
                        </p>

                        <p className="mt-2 text-sm text-[#85829d]">
                          {item?.location || "Location unavailable"}
                        </p>

                        <p className="mt-2 font-bold text-[#6954d1]">
                          ₹{booking.pricePerDay} / day
                        </p>
                      </div>
                    </div>

                    {/* Borrower Details */}
                    <div className="rounded-2xl bg-[#eee5ff] p-4">
                      <p className="text-sm font-bold text-[#25213d]">
                        Borrower details
                      </p>

                      <p className="mt-3 font-semibold text-[#25213d]">
                        {borrower?.name || "Borrower"}
                      </p>

                      <p className="mt-1 break-all text-sm text-[#85829d]">
                        {borrower?.email || "Email unavailable"}
                      </p>

                      {/* Borrower Location */}
                      <div className="mt-4 border-t border-[#e9e6f3] pt-4">
                        <p className="text-sm font-bold text-[#25213d]">
                          Borrower location
                        </p>

                        <p className="mt-2 text-sm leading-6 text-[#85829d]">
                          {booking.borrowerLocation ||
                            "Location not available for this request"}
                        </p>

                        {borrowerMapUrl && (
                          <a
                            href={borrowerMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#eeeaff] px-4 py-2.5 text-sm font-bold text-[#6954d1] transition hover:bg-[#e3ddff]"
                          >
                            View Borrower Location on Map
                            <span>↗</span>
                          </a>
                        )}
                      </div>

                      {/* Previous Borrower Reviews */}
                      <div className="mt-5 border-t border-[#dcd2f0] pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[#25213d]">
                            Previous lender reviews
                          </p>

                          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#6954d1]">
                            {reviews.length}{" "}
                            {reviews.length === 1 ? "Review" : "Reviews"}
                          </span>
                        </div>

                        {reviewLoading[booking._id] ? (
                          <p className="mt-3 text-sm text-[#85829d]">
                            Loading borrower reviews...
                          </p>
                        ) : reviewInfo?.error ? (
                          <div className="mt-3">
                            <p className="text-sm text-red-600">
                              {reviewInfo.error}
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                fetchBorrowerReviews(booking._id)
                              }
                              className="mt-2 text-sm font-bold text-[#6954d1] hover:underline"
                            >
                              Try again
                            </button>
                          </div>
                        ) : reviews.length === 0 ? (
                          <p className="mt-3 text-sm leading-6 text-[#85829d]">
                            This borrower has no previous lender reviews yet.
                          </p>
                        ) : (
                          <div className="mt-4 space-y-3">
                            {reviews.map((review) => (
                              <div
                                key={review._id}
                                className="rounded-xl border border-[#e9e6f3] bg-white p-4"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div>
                                    <p className="text-sm font-bold text-[#25213d]">
                                      {review.lender?.name || "Lender"}
                                    </p>

                                    <p className="mt-1 text-xs text-[#85829d]">
                                      {formatReviewDate(review.createdAt)}
                                    </p>
                                  </div>

                                  <div
                                    className="text-sm tracking-wide text-amber-500"
                                    aria-label={`${review.rating} out of 5 stars`}
                                  >
                                    {"★".repeat(
                                      Number(review.rating) || 0
                                    )}
                                    {"☆".repeat(
                                      5 - (Number(review.rating) || 0)
                                    )}
                                  </div>
                                </div>

                                <p className="mt-3 text-sm leading-6 text-[#625f78]">
                                  {review.comment}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Review Form */}
                  {booking.status === "completed" && (
                    <div className="mt-6 rounded-2xl border border-[#e4def8] bg-[#faf9ff] p-5">
                      <h3 className="text-lg font-extrabold text-[#25213d]">
                        Borrower Review
                      </h3>

                      {reviewLoading[booking._id] ? (
                        <p className="mt-3 text-sm text-[#85829d]">
                          Checking review history...
                        </p>
                      ) : reviewInfo?.error ? (
                        <p className="mt-3 text-sm text-red-600">
                          Please load the review history before submitting a review.
                        </p>
                      ) : alreadyReviewed ? (
                        <p className="mt-3 text-sm font-semibold text-green-700">
                          You have already submitted a review for this booking.
                        </p>
                      ) : (
                        <>
                          <p className="mt-2 text-sm text-[#85829d]">
                            Share your experience with this borrower after the item has been returned.
                          </p>

                          {/* Rating */}
                          <div className="mt-5">
                            <p className="mb-2 text-sm font-bold text-[#25213d]">
                              Your rating
                            </p>

                            <div className="flex gap-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() =>
                                    handleReviewFormChange(
                                      booking._id,
                                      "rating",
                                      star
                                    )
                                  }
                                  disabled={reviewSubmitting[booking._id]}
                                  className={`text-3xl transition ${
                                    star <= currentReviewForm.rating
                                      ? "text-amber-400"
                                      : "text-gray-300"
                                  } disabled:cursor-not-allowed`}
                                  aria-label={`Rate ${star} out of 5 stars`}
                                >
                                  ★
                                </button>
                              ))}
                            </div>

                            <p className="mt-1 text-xs text-[#85829d]">
                              {currentReviewForm.rating} out of 5 stars
                            </p>
                          </div>

                          {/* Comment */}
                          <div className="mt-5">
                            <label
                              htmlFor={`review-comment-${booking._id}`}
                              className="mb-2 block text-sm font-bold text-[#25213d]"
                            >
                              Your review
                            </label>

                            <textarea
                              id={`review-comment-${booking._id}`}
                              rows="4"
                              maxLength="1000"
                              value={currentReviewForm.comment}
                              onChange={(event) =>
                                handleReviewFormChange(
                                  booking._id,
                                  "comment",
                                  event.target.value
                                )
                              }
                              disabled={reviewSubmitting[booking._id]}
                              placeholder="Describe your experience with this borrower..."
                              className="w-full resize-y rounded-xl border border-[#e4def8] bg-white px-4 py-3 text-sm text-[#25213d] outline-none transition placeholder:text-[#aaa6bb] focus:border-[#6954d1] disabled:opacity-60"
                            />

                            <p className="mt-1 text-right text-xs text-[#85829d]">
                              {currentReviewForm.comment.length}/1000
                            </p>
                          </div>

                          {/* Review Submission Error */}
                          {reviewSubmitErrors[booking._id] && (
                            <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                              {reviewSubmitErrors[booking._id]}
                            </p>
                          )}

                          {/* Submit Button */}
                          <div className="mt-4 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                handleSubmitReview(booking._id)
                              }
                              disabled={reviewSubmitting[booking._id]}
                              className="rounded-xl bg-[#6854cb] px-6 py-3 font-bold text-white shadow-md shadow-[#6854cb]/10 transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {reviewSubmitting[booking._id]
                                ? "Submitting..."
                                : "Submit Review"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Booking Details */}
                  <div className="mt-6 rounded-2xl bg-[#f8f7fc] p-5">
                    <h3 className="font-bold text-[#25213d]">
                      Booking details
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
                      <div>
                        <p className="text-sm text-[#85829d]">
                          Selected dates
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {booking.selectedDates?.map((date) => (
                            <span
                              key={date}
                              className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#6954d1]"
                            >
                              {formatDate(date)}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-[#85829d]">
                          Total days
                        </p>

                        <p className="mt-2 font-bold text-[#25213d]">
                          {booking.totalDays} days
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-[#85829d]">
                          Total amount
                        </p>

                        <p className="mt-2 text-xl font-extrabold text-[#6954d1]">
                          ₹{booking.totalAmount}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Deadline */}
                  {booking.paymentDeadline && (
                    <p className="mt-4 text-sm text-[#85829d]">
                      Payment deadline:{" "}
                      <span className="font-semibold text-[#25213d]">
                        {new Date(
                          booking.paymentDeadline
                        ).toLocaleString("en-IN")}
                      </span>
                    </p>
                  )}

                  {/* Rejection Reason */}
                  {booking.status === "rejected" &&
                    booking.rejectionReason && (
                      <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                        <p className="text-sm font-semibold text-red-700">
                          Rejection reason
                        </p>

                        <p className="mt-1 text-sm text-red-600">
                          {booking.rejectionReason}
                        </p>
                      </div>
                    )}

                  {/* Action Buttons */}
                  {booking.status === "pending" && (
                    <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#eeeaf5] pt-5">
                      <button
                        type="button"
                        onClick={() => handleReject(booking._id)}
                        disabled={isProcessing}
                        className="rounded-xl border border-red-200 px-6 py-3 font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isProcessing ? "Please wait..." : "Reject"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApprove(booking._id)}
                        disabled={isProcessing}
                        className="rounded-xl bg-[#6854cb] px-6 py-3 font-bold text-white shadow-md shadow-[#6854cb]/10 transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isProcessing ? "Please wait..." : "Approve"}
                      </button>
                    </div>
                  )}

                  {/* Mark as Completed */}
                  {booking.status === "confirmed" &&
                    booking.paymentStatus === "paid" && (
                      <div className="mt-6 flex flex-wrap justify-end border-t border-[#eeeaf5] pt-5">
                        <button
                          type="button"
                          onClick={() => handleComplete(booking._id)}
                          disabled={isProcessing}
                          className="rounded-xl bg-[#6854cb] px-6 py-3 font-bold text-white shadow-md shadow-[#6854cb]/10 transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing
                            ? "Please wait..."
                            : "Mark as Completed"}
                        </button>
                      </div>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BookingRequests;
