export default function LenderItemsPage(props) {
  const {
    handleAddItem,
    loading,
    error,
    items,
    activeImageIndexes,
    handlePreviousImage,
    handleNextImage,
    handleToggleItemReviews,
    expandedReviewItemId,
    itemReviewsLoadingById,
    itemReviewsErrorById,
    itemReviewsById,
    formatReviewDate,
  } = props;

  return (
          <>
            {/* Page Heading */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
              <div>
                <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
                  LENDER WORKSPACE
                </p>

                <h1 className="text-4xl font-extrabold tracking-tight text-[#25213d]">
                  My Items
                </h1>

                <p className="mt-3 text-lg text-[#85829d]">
                  Manage all your listings independently.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddItem}
                className="rounded-2xl bg-[#6854cb] px-7 py-4 font-bold text-white shadow-lg shadow-[#6854cb]/10 transition hover:bg-[#5843bb]"
              >
                + Add an item
              </button>
            </div>

            {/* Items Display Section */}
            {loading ? (
              <div className="flex min-h-[330px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                <p className="text-lg font-semibold text-[#85829d]">
                  Loading your items...
                </p>
              </div>
            ) : error ? (
              <div className="flex min-h-[330px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6">
                <p className="text-center font-semibold text-red-500">
                  {error}
                </p>
              </div>
            ) : items.length === 0 ? (
              <div className="flex min-h-[330px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6 py-12 text-center">
                <div className="mb-5 text-5xl text-[#85829d]">
                  ▤
                </div>

                <h2 className="text-xl font-bold text-[#77758e]">
                  No items listed yet
                </h2>

                <p className="mt-5 text-base leading-relaxed text-[#85829d] md:text-lg">
                  Upload photos, set your price and location to get started.
                </p>

                <button
                  type="button"
                  onClick={handleAddItem}
                  className="mt-5 rounded-2xl bg-[#6854cb] px-6 py-4 font-bold text-white shadow-lg shadow-[#6854cb]/10 transition hover:bg-[#5843bb]"
                >
                  Create your first listing
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => {
                  const totalImages = item.images?.length || 0;
                  const activeIndex = activeImageIndexes[item._id] || 0;

                  const mapUrl =
                    item.latitude != null && item.longitude != null
                      ? `https://www.google.com/maps?q=${item.latitude},${item.longitude}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location || "")}`;

                  return (
                    <div
                      key={item._id}
                      className="overflow-hidden rounded-3xl border border-[#e9e6f3] bg-white shadow-sm"
                    >
                      {/* Item Image Carousel */}
                      <div className="relative flex h-48 items-center justify-center bg-[#f0ecff]">
                        {totalImages > 0 ? (
                          <>
                            <img
                              src={item.images[activeIndex]}
                              alt={`${item.title} - Image ${activeIndex + 1}`}
                              className="h-full w-full object-cover"
                            />

                            {totalImages > 1 && (
                              <>
                                {activeIndex > 0 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handlePreviousImage(item._id, totalImages)
                                    }
                                    aria-label="Previous image"
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-3xl font-bold text-black transition hover:scale-125"
                                  >
                                    ‹
                                  </button>
                                )}

                                {activeIndex < totalImages - 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleNextImage(item._id, totalImages)
                                    }
                                    aria-label="Next image"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-3xl font-bold text-black transition hover:scale-125"
                                  >
                                    ›
                                  </button>
                                )}

                                <div className="absolute bottom-3 right-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">
                                  {activeIndex + 1} / {totalImages}
                                </div>
                              </>
                            )}
                          </>
                        ) : (
                          <span className="text-5xl text-[#85829d]">
                            ▤
                          </span>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="p-5">
                        <h2 className="text-xl font-bold text-[#25213d]">
                          {item.title}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <p className="text-sm text-[#85829d]">
                            <span className="mr-1">📍</span>
                            {item.location}
                          </p>

                          <a
                            href={mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-[#6954d1] transition hover:text-[#5843bb] hover:underline"
                          >
                            View on Map ↗
                          </a>
                        </div>

                        <p className="mt-4 font-bold text-[#6954d1]">
                          ₹{item.pricePerDay} / day
                        </p>

                        <div className="mt-5 border-t border-[#e9e6f3] pt-4">
                          <button
                            type="button"
                            onClick={() => handleToggleItemReviews(item._id)}
                            className="text-sm font-bold text-[#6954d1] transition hover:text-[#5843bb] hover:underline"
                          >
                            {expandedReviewItemId === item._id
                              ? "Hide reviews"
                              : "View reviews"}
                          </button>

                          {expandedReviewItemId === item._id && (
                            <div className="mt-4">
                              {itemReviewsLoadingById[item._id] ? (
                                <p className="text-sm font-semibold text-[#85829d]">
                                  Loading reviews...
                                </p>
                              ) : itemReviewsErrorById[item._id] ? (
                                <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                                  {itemReviewsErrorById[item._id]}
                                </p>
                              ) : (itemReviewsById[item._id] || []).length === 0 ? (
                                <p className="text-sm text-[#85829d]">
                                  No reviews yet for this item.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  {(itemReviewsById[item._id] || []).map((review) => (
                                    <div
                                      key={review._id}
                                      className="rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-4"
                                    >
                                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                          <p className="text-sm font-bold text-[#25213d]">
                                            {review.borrower?.name || "Borrower"}
                                          </p>
                                          <p className="mt-1 text-xs text-[#85829d]">
                                            {formatReviewDate(review.createdAt)}
                                          </p>
                                        </div>
                                        <p className="text-sm font-semibold text-[#6954d1]">
                                          {review.rating}/5
                                        </p>
                                      </div>
                                      <p className="mt-3 text-sm leading-relaxed text-[#55506f]">
                                        {review.comment}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
  );
}
