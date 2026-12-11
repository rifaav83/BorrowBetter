
import { useEffect, useState } from "react";

function BorrowerReviewsPage() {
  const [bookings, setBookings] = useState([]);
  const [reviewsByBooking, setReviewsByBooking] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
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
            data.message || "Failed to load bookings."
          );
        }

        const bookingList = data.bookings || [];
        setBookings(bookingList);

        const results = await Promise.all(
          bookingList.map(async (booking) => {
            const reviewResponse = await fetch(
              `http://localhost:5000/api/reviews/booking/${booking._id}/borrower-reviews`,
              {
                method: "GET",
                credentials: "include",
              }
            );

            const reviewData = await reviewResponse.json();

            if (!reviewResponse.ok) {
              throw new Error(
                reviewData.message || "Failed to load reviews."
              );
            }

            return {
              bookingId: booking._id,
              reviews: reviewData.reviews || [],
            };
          })
        );

        const reviewMap = {};

        results.forEach((result) => {
          result.reviews.forEach((review) => {
            const borrowerId =
              review.borrower?._id ||
              bookingList.find(
                (booking) =>
                  String(booking._id) === String(result.bookingId)
              )?.borrower?._id;

            const key = borrowerId
              ? String(borrowerId)
              : String(result.bookingId);

            if (!reviewMap[key]) {
              reviewMap[key] = {
                borrower:
                  bookingList.find(
                    (booking) =>
                      String(booking._id) === String(result.bookingId)
                  )?.borrower,
                reviews: [],
              };
            }

            if (
              !reviewMap[key].reviews.some(
                (existing) =>
                  String(existing._id) === String(review._id)
              )
            ) {
              reviewMap[key].reviews.push(review);
            }
          });
        });

        setReviewsByBooking(reviewMap);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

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

  const allReviewGroups = Object.values(reviewsByBooking);
  const totalReviews = allReviewGroups.reduce(
    (total, group) => total + group.reviews.length,
    0
  );

  return (
    <div>
      <div className="mb-8">
        <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
          LENDER WORKSPACE
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight text-[#25213d]">
          Borrower Reviews
        </h1>

        <p className="mt-3 text-lg text-[#85829d]">
          View the reviews you have written about your borrowers.
        </p>
      </div>

      {!loading && !error && (
        <div className="mb-6 rounded-2xl border border-[#e9e6f3] bg-white px-5 py-4 shadow-sm">
          <p className="text-sm font-medium text-[#85829d]">
            Reviews submitted
          </p>

          <p className="mt-1 text-2xl font-extrabold text-[#25213d]">
            {totalReviews}
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[250px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
          <p className="font-semibold text-[#85829d]">
            Loading borrower reviews...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
          <p className="font-semibold text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-[#6854cb] px-6 py-3 font-bold text-white hover:bg-[#5843bb]"
          >
            Try Again
          </button>
        </div>
      ) : totalReviews === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6 text-center">
          <div className="mb-5 text-5xl text-[#85829d]">☆</div>

          <h2 className="text-xl font-bold text-[#25213d]">
            No borrower reviews yet
          </h2>

          <p className="mt-3 max-w-md text-[#85829d]">
            Reviews you submit after completing bookings will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {allReviewGroups.map((group, index) => (
            <section
              key={index}
              className="rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm"
            >
              <div className="mb-5 border-b border-[#eeeaf5] pb-4">
                <h2 className="text-xl font-extrabold text-[#25213d]">
                  {group.borrower?.name || "Borrower"}
                </h2>

                <p className="mt-1 text-sm text-[#85829d]">
                  {group.reviews.length}{" "}
                  {group.reviews.length === 1 ? "review" : "reviews"}
                </p>
              </div>

              <div className="space-y-4">
                {group.reviews.map((review) => (
                  <div
                    key={review._id}
                    className="rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-bold text-[#25213d]">
                        Your review
                      </p>

                      <p className="text-xs text-[#85829d]">
                        {formatReviewDate(review.createdAt)}
                      </p>
                    </div>

                    <div
                      className="mt-3 text-xl tracking-wide text-amber-500"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {"★".repeat(
                        Math.min(
                          5,
                          Math.max(0, Number(review.rating) || 0)
                        )
                      )}
                      {"☆".repeat(
                        5 -
                          Math.min(
                            5,
                            Math.max(0, Number(review.rating) || 0)
                          )
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[#625f78]">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default BorrowerReviewsPage;
