
export default function ReviewsTrustPage({
  reviewsLoading,
  reviewsError,
  myReviews,
  formatReviewDate,
  setActivePage,
}) {
  return (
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
  );
}
