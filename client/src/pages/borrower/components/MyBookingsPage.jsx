export default function MyBookingsPage({
  paymentMessage,
  bookingsLoading,
  bookingsError,
  myBookings,
  fetchMyBookings,
  setActivePage,
  formatBookingDate,
  formatPaymentDeadline,
  getBookingStatusStyle,
  handleOpenPaymentModal,
  reviewedBookingIds,
  itemReviewMessages,
  itemReviewForms,
  handleItemReviewInputChange,
  itemReviewSubmitting,
  handleSubmitItemReview,
}) {
  return (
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
  );
}
