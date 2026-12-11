
export default function ItemsSection({
  items,
  itemsLoading,
  itemsError,
  itemMessage,
  updatingItemId,
  formatCurrency,
  handleItemAction,
}) {
  return (
    <div className="rounded-2xl border border-[#e9e7f2] bg-white p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#191a3c]">All Items</h2>
        <p className="mt-1 text-sm text-[#7d7e9e]">
          Review and manage items listed by lenders.
        </p>
      </div>

      {itemMessage && (
        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          {itemMessage}
        </div>
      )}

      {itemsError && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
          {itemsError}
        </div>
      )}

      {itemsLoading ? (
        <p className="py-8 text-center text-[#7d7e9e]">
          Loading items...
        </p>
      ) : items.length === 0 && !itemsError ? (
        <p className="py-8 text-center text-[#7d7e9e]">
          No items found.
        </p>
      ) : (
        !itemsLoading && (
          <div className="max-h-[600px] overflow-x-auto overflow-y-auto overscroll-contain">
            <table className="w-full min-w-[950px] text-left">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b border-[#eeeaf5] text-sm text-[#7d7e9e]">
                  <th className="px-4 py-4 font-semibold">Item</th>
                  <th className="px-4 py-4 font-semibold">Lender</th>
                  <th className="px-4 py-4 font-semibold">Category</th>
                  <th className="px-4 py-4 font-semibold">Price / Day</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-[#f0edf6] last:border-0"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {item.images?.[0] ? (
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-14 w-14 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#f0ebff] text-xl text-[#8064d8]">
                            ▤
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-[#25213d]">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-[#9696aa]">
                            {item.location || "Location not provided"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-[#25213d]">
                        {item.lender?.name || "Unknown"}
                      </p>
                      <p className="mt-1 text-xs text-[#9696aa]">
                        {item.lender?.email || ""}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-[#7d7e9e]">
                      {item.category?.name || "—"}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-[#25213d]">
                      {formatCurrency(item.pricePerDay)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          item.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : item.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : item.status === "rejected"
                            ? "bg-red-100 text-red-600"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      {updatingItemId === item._id ? (
                        <span className="text-xs text-[#7d7e9e]">
                          Please wait...
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {item.status === "pending" && (
                            <>
                              <button
                                onClick={() =>
                                  handleItemAction(item, "approve")
                                }
                                className="rounded-lg bg-green-100 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-200"
                              >
                                Approve
                              </button>

                              <button
                                onClick={() =>
                                  handleItemAction(item, "reject")
                                }
                                className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-200"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {item.status === "approved" && (
                            <button
                              onClick={() =>
                                handleItemAction(item, "remove")
                              }
                              className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-200"
                            >
                              Remove
                            </button>
                          )}

                          {item.status !== "pending" &&
                            item.status !== "approved" && (
                              <span className="text-xs text-[#9696aa]">
                                No actions
                              </span>
                            )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      <div className="mt-5 text-sm text-[#9696aa]">
        Total listed items: {items.length}
      </div>
    </div>
  );
}
