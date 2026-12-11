export default function DashboardSection({ loading, error, stats, dashboardCards, formatCurrency }) {
  return (
          <>
            {loading && (
              <div className="rounded-2xl border border-[#e9e7f2] bg-white p-8 text-[#7d7e9e]">
                Loading dashboard statistics...
              </div>
            )}

            {!loading && error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <p className="font-semibold text-red-600">{error}</p>
              </div>
            )}

            {!loading && !error && stats && (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {dashboardCards.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-[#e9e7f2] bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-[#7d7e9e]">
                          {card.title}
                        </p>

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f0ebff] text-xl font-bold text-[#8064d8]">
                          {card.icon}
                        </div>
                      </div>

                      <h2 className="mt-5 break-words text-2xl font-extrabold text-[#191a3c]">
                        {card.value}
                      </h2>
                    </div>
                  ))}
                </div>

                <div className="mt-7 rounded-2xl border border-[#e9e7f2] bg-white p-5 sm:p-6">
                  <h2 className="text-xl font-bold text-[#191a3c]">
                    Revenue Breakdown
                  </h2>

                  <p className="mt-1 text-sm text-[#7d7e9e]">
                    Based on successfully paid bookings.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                    <div className="rounded-xl bg-[#f8f6ff] p-5">
                      <p className="text-sm text-[#7d7e9e]">
                        Total Rental Revenue
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#191a3c]">
                        {formatCurrency(stats.totalRevenue)}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-[#f8f6ff] p-5">
                      <p className="text-sm text-[#7d7e9e]">
                        Platform Commission (5%)
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#8064d8]">
                        {formatCurrency(stats.platformRevenue)}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-[#f8f6ff] p-5">
                      <p className="text-sm text-[#7d7e9e]">
                        Lender Earnings (95%)
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#191a3c]">
                        {formatCurrency(stats.lenderEarnings)}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-5 text-xs text-[#9696aa]">
                    Note: Platform commission and lender earnings are demo
                    calculations. They do not represent actual lender payouts.
                  </p>
                </div>
              </>
            )}
          </>
  );
}
