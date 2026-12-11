
export default function LenderProfilePage(props) {
  const {
    profile,
    profileLoading,
    profileError,
    profileMessage,
    profileName,
    setProfileName,
    profileEmail,
    setProfileEmail,
    savingProfile,
    handleSaveProfile,
    showPasswordForm,
    setShowPasswordForm,
    setPasswordError,
    setPasswordMessage,
    setCurrentPassword,
    setNewPassword,
    setConfirmPassword,
    passwordError,
    passwordMessage,
    changingPassword,
    handleChangePassword,
    currentPassword,
    newPassword,
    confirmPassword,
    handleRoleSwitch,
    switchingRole,
  } = props;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
          LENDER WORKSPACE
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight text-[#25213d]">
          My profile
        </h1>

        <p className="mt-3 text-lg text-[#85829d]">
          Manage your personal information and account security.
        </p>
      </div>

      {profileLoading ? (
        <div className="flex min-h-[250px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
          <p className="font-semibold text-[#85829d]">
            Loading your profile...
          </p>
        </div>
      ) : profileError && !profile ? (
        <div className="rounded-3xl border border-red-200 bg-white p-6">
          <p className="font-semibold text-red-500">{profileError}</p>
        </div>
      ) : profile ? (
        <div className="space-y-7">
          {/* Profile Information */}
          <section className="rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9279ed] to-[#6552c9] text-3xl font-extrabold text-white">
                {profile.name?.charAt(0)?.toUpperCase() || "L"}
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-[#25213d]">
                  Personal information
                </h2>

                <p className="mt-1 text-sm text-[#85829d]">
                  Your BorrowBetter account details
                </p>
              </div>
            </div>

            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#f8f7fc] p-5">
                <p className="text-sm font-semibold text-[#85829d]">
                  Current role
                </p>

                <p className="mt-2 text-lg font-bold text-[#6954d1]">
                  Lender
                </p>
              </div>

              <div className="rounded-2xl bg-[#f8f7fc] p-5">
                <p className="text-sm font-semibold text-[#85829d]">
                  Account status
                </p>

                <p
                  className={`mt-2 text-lg font-bold ${
                    profile.status === "active"
                      ? "text-green-600"
                      : "text-red-500"
                  }`}
                >
                  {profile.status
                    ? profile.status.charAt(0).toUpperCase() +
                      profile.status.slice(1)
                    : "Not available"}
                </p>
              </div>
            </div>

            {/* Switch Role */}
            <div className="mb-7 rounded-2xl border border-[#e9e6f3] bg-[#faf9ff] p-5">
              <h3 className="text-lg font-extrabold text-[#25213d]">
                Switch account role
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                You can use the same BorrowBetter account as both a
                Borrower and a Lender. Your existing account and listings
                will remain unchanged.
              </p>

              <button
                type="button"
                onClick={handleRoleSwitch}
                disabled={switchingRole}
                className="mt-4 rounded-xl bg-[#6854cb] px-6 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {switchingRole ? "Switching..." : "Switch to Borrower"}
              </button>
            </div>

            {/* Edit Profile */}
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#55516f]">
                  Full name
                </label>

                <input
                  type="text"
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#55516f]">
                  Email address
                </label>

                <input
                  type="email"
                  value={profileEmail}
                  onChange={(event) => setProfileEmail(event.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                  required
                />
              </div>

              {profileError && (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                  {profileError}
                </p>
              )}

              {profileMessage && (
                <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                  {profileMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-xl bg-[#6854cb] px-7 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : "Save changes"}
              </button>
            </form>
          </section>

          {/* Change Password */}
          <section className="rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-[#25213d]">
                Change password
              </h2>

              <p className="mt-2 text-sm text-[#85829d]">
                Choose a new password to keep your account secure.
              </p>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#55516f]">
                  Current password
                </label>

                <input
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#55516f]">
                  New password
                </label>

                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Enter new password (minimum 8 characters)"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#55516f]">
                  Confirm new password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#e5e1f0] bg-white px-4 py-3 text-[#25213d] outline-none transition focus:border-[#8064d8] focus:ring-2 focus:ring-[#8064d8]/10"
                  required
                />
              </div>

              {passwordError && (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                  {passwordError}
                </p>
              )}

              {passwordMessage && (
                <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                  {passwordMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={changingPassword}
                className="rounded-xl bg-[#6854cb] px-7 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {changingPassword ? "Updating..." : "Update password"}
              </button>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
