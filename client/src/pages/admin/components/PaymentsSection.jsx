
export default function PaymentsSection({
  payments,
  paymentSummary,
  paymentsLoading,
  paymentsError,
  formatCurrency,
  formatDate,
}) {
  return (
    <div className="space-y-6">
      {paymentsError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
          {paymentsError}
        </div>
      )}

      {paymentsLoading ? (
        <div className="rounded-2xl border border-[#e9e7f2] bg-white p-8 text-center text-[#7d7e9e]">
          Loading payment details...
        </div>
      ) : !paymentsError ? (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Successful Payments",
                value: paymentSummary?.totalPayments ?? 0,
                icon: "✓",
              },
              {
                title: "Total Rental Revenue",
                value: formatCurrency(paymentSummary?.totalRevenue),
                icon: "₹",
              },
              {
                title: "Platform Revenue (5%)",
                value: formatCurrency(paymentSummary?.platformRevenue),
                icon: "↗",
              },
              {
                title: "Lender Earnings (95%)",
                value: formatCurrency(paymentSummary?.lenderEarnings),
                icon: "♙",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-[#e9e7f2] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#7d7e9e]">
                    {card.title}
                  </p>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0ebff] text-lg font-bold text-[#8064d8]">
                    {card.icon}
                  </div>
                </div>

                <h3 className="mt-4 break-words text-xl font-extrabold text-[#191a3c]">
                  {card.value}
                </h3>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#e9e7f2] bg-white p-4 sm:p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#191a3c]">
                Payment History
              </h2>
              <p className="mt-1 text-sm text-[#7d7e9e]">
                All successfully paid BorrowBetter bookings.
              </p>
            </div>

            {payments.length === 0 ? (
              <p className="py-10 text-center text-[#7d7e9e]">
                No successful payments found yet.
              </p>
            ) : (
              <div className="max-h-[600px] overflow-x-auto overflow-y-auto overscroll-contain">
                <table className="w-full min-w-[1000px] text-left">
                  <thead className="sticky top-0 z-10 bg-white">
                    <tr className="border-b border-[#eeeaf5] text-sm text-[#7d7e9e]">
                      <th className="px-4 py-4 font-semibold">Item</th>
                      <th className="px-4 py-4 font-semibold">Borrower</th>
                      <th className="px-4 py-4 font-semibold">Lender</th>
                      <th className="px-4 py-4 font-semibold">Amount</th>
                      <th className="px-4 py-4 font-semibold">Order ID</th>
                      <th className="px-4 py-4 font-semibold">Last Updated</th>
                      <th className="px-4 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((payment) => (
                      <tr
                        key={payment._id}
                        className="border-b border-[#f0edf6] last:border-0"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            {payment.item?.images?.[0] ? (
                              <img
                                src={payment.item.images[0]}
                                alt={payment.item.title || "Item"}
                                className="h-12 w-12 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f0ebff] text-[#8064d8]">
                                ▤
                              </div>
                            )}

                            <span className="font-semibold text-[#25213d]">
                              {payment.item?.title || "Item unavailable"}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-medium text-[#25213d]">
                            {payment.borrower?.name || "Unknown"}
                          </p>
                          <p className="mt-1 text-xs text-[#9696aa]">
                            {payment.borrower?.email || ""}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-medium text-[#25213d]">
                            {payment.lender?.name || "Unknown"}
                          </p>
                          <p className="mt-1 text-xs text-[#9696aa]">
                            {payment.lender?.email || ""}
                          </p>
                        </td>

                        <td className="px-4 py-4 font-semibold text-[#25213d]">
                          {formatCurrency(payment.totalAmount)}
                        </td>

                        <td className="px-4 py-4 text-xs text-[#7d7e9e]">
                          {payment.cashfreeOrderId || "—"}
                        </td>

                        <td className="px-4 py-4 text-sm text-[#7d7e9e]">
                          {formatDate(payment.updatedAt)}
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            Paid
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-5 text-sm text-[#9696aa]">
              Total successful payments: {payments.length}
            </div>
          </div>

          <div className="rounded-xl border border-[#e9e7f2] bg-[#f8f6ff] p-5">
            <h3 className="font-semibold text-[#191a3c]">
              Revenue calculation
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#7d7e9e]">
              BorrowBetter calculates a 5% platform commission and
              95% lender earnings from successful rental payments.
              These are demo calculations only. Actual lender payouts
              and split settlements have not been implemented.
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}
