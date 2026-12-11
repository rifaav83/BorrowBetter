
export default function ProfileSection({
  profileLoading,
  profileMessage,
  profileError,
  profileSaving,
  adminProfile,
  editName,
  setEditName,
  editEmail,
  setEditEmail,
  handleSaveProfile,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmNewPassword,
  setConfirmNewPassword,
  passwordMessage,
  passwordError,
  passwordLoading,
  handleChangePassword,
  logoutLoading,
  logoutError,
  handleAdminLogout,
}) {
  return (
    <div className="max-w-3xl space-y-6">
      {/* Editable profile information */}
      <div className="rounded-2xl border border-[#e9e7f2] bg-white p-5 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#191a3c]">
            Admin Information
          </h2>

          <p className="mt-1 text-sm text-[#7d7e9e]">
            View and update your personal details.
          </p>
        </div>

        {profileLoading && (
          <p className="py-6 text-center text-[#7d7e9e]">
            Loading profile...
          </p>
        )}

        {profileError && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {profileError}
          </div>
        )}

        {profileMessage && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            {profileMessage}
          </div>
        )}

        {!profileLoading && adminProfile && (
          <>
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#f0ebff] text-2xl font-bold text-[#8064d8]">
                {editName?.charAt(0)?.toUpperCase() || "A"}
              </div>

              <div className="min-w-0">
                <h3 className="break-words text-lg font-bold text-[#191a3c]">
                  {adminProfile.name || "Admin"}
                </h3>
                <p className="text-sm text-[#7d7e9e]">
                  BorrowBetter Administrator
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#25213d]">
                  Full Name
                </label>

                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                  className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#25213d]">
                  Email Address
                </label>

                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
                />
              </div>

              <button
                type="submit"
                disabled={profileSaving}
                className="w-full rounded-xl bg-[#8064d8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6e53c3] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {profileSaving ? "Saving Changes..." : "Save Changes"}
              </button>
            </form>
          </>
        )}
      </div>

      {/* Change password */}
      <div className="rounded-2xl border border-[#e9e7f2] bg-white p-5 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#191a3c]">
            Change Password
          </h2>

          <p className="mt-1 text-sm text-[#7d7e9e]">
            Update your account password securely.
          </p>
        </div>

        {passwordMessage && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            {passwordMessage}
          </div>
        )}

        {passwordError && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
            {passwordError}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#25213d]">
              Current Password
            </label>

            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#25213d]">
              New Password
            </label>

            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              required
              minLength={8}
              className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
            />

            <p className="mt-2 text-xs text-[#9696aa]">
              Password must contain at least 8 characters.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#25213d]">
              Confirm New Password
            </label>

            <input
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              required
              className="w-full rounded-xl border border-[#e5e1ef] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a18ae8] focus:ring-2 focus:ring-[#f0ebff]"
            />
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="w-full rounded-xl bg-[#8064d8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6e53c3] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {passwordLoading ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>

      {/* Logout */}
      <div className="rounded-2xl border border-red-100 bg-white p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#191a3c]">
              Logout
            </h2>

            <p className="mt-1 text-sm text-[#7d7e9e]">
              Sign out of your BorrowBetter admin account.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAdminLogout}
            disabled={logoutLoading}
            className="w-full rounded-xl bg-red-50 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {logoutLoading ? "Logging out..." : "Logout"}
          </button>
        </div>

        {logoutError && (
          <p className="mt-4 text-sm font-medium text-red-600">
            {logoutError}
          </p>
        )}
      </div>
    </div>
  );
}
