
export default function UsersSection({
  users,
  usersLoading,
  usersError,
  userMessage,
  updatingUserId,
  handleUserStatusChange,
}) {
  return (
    <div className="rounded-2xl border border-[#e9e7f2] bg-white p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#191a3c]">All Users</h2>
        <p className="mt-1 text-sm text-[#7d7e9e]">
          View and manage registered BorrowBetter users.
        </p>
      </div>

      {userMessage && (
        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          {userMessage}
        </div>
      )}

      {usersError && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
          {usersError}
        </div>
      )}

      {usersLoading ? (
        <p className="py-8 text-center text-[#7d7e9e]">
          Loading users...
        </p>
      ) : users.length === 0 && !usersError ? (
        <p className="py-8 text-center text-[#7d7e9e]">
          No users found.
        </p>
      ) : (
        !usersLoading && (
          <div className="max-h-[500px] overflow-x-auto overflow-y-auto overscroll-contain">
            <table className="w-full min-w-[650px] text-left">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b border-[#eeeaf5] text-sm text-[#7d7e9e]">
                  <th className="px-4 py-4 font-semibold">Name</th>
                  <th className="px-4 py-4 font-semibold">Email</th>
                  <th className="px-4 py-4 font-semibold">Roles</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-[#f0edf6] last:border-0"
                  >
                    <td className="px-4 py-4 font-semibold text-[#25213d]">
                      {user.name}
                    </td>

                    <td className="px-4 py-4 text-sm text-[#7d7e9e]">
                      {user.email}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {(user.roles || []).map((role) => (
                          <span
                            key={role}
                            className="rounded-full bg-[#f0ebff] px-3 py-1 text-xs font-semibold capitalize text-[#8064d8]"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          user.status === "blocked"
                            ? "bg-red-100 text-red-600"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {user.status || "active"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => handleUserStatusChange(user)}
                        disabled={updatingUserId === user._id}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          user.status === "blocked"
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-red-100 text-red-600 hover:bg-red-200"
                        }`}
                      >
                        {updatingUserId === user._id
                          ? "Please wait..."
                          : user.status === "blocked"
                          ? "Unblock"
                          : "Block"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      <div className="mt-5 text-sm text-[#9696aa]">
        Total registered users: {users.length}
      </div>
    </div>
  );
}
