
export default function MyProfilePage({
  profileLoading,
  profileError,
  profileMessage,
  profileName,
  setProfileName,
  profileEmail,
  setProfileEmail,
  setProfileError,
  setProfileMessage,
  savingProfile,
  handleSaveProfile,
  borrowerLocation,
  handleOpenLocationModal,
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
  switchingRole,
  handleSwitchRole,
}) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
          ACCOUNT SETTINGS
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#25213d] md:text-4xl">
          My Profile
        </h1>
        <p className="mt-3 text-base text-[#85829d] md:text-lg">
          Manage your personal information, password and account role.
        </p>
      </div>

      {profileLoading ? (
        <div className="flex min-h-[220px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
          <p className="font-semibold text-[#85829d]">
            Loading your profile...
          </p>
        </div>
      ) : (
        <>
          {profileError && (
            <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {profileError}
            </p>
          )}

          {profileMessage && (
            <p className="mb-5 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
              {profileMessage}
            </p>
          )}

          <section className="mb-6 rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-extrabold text-[#25213d]">
                Personal Information
              </h2>
              <p className="mt-2 text-sm text-[#85829d]">
                Update the name and email address associated with your account.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label
                  htmlFor="borrower-profile-name"
                  className="mb-2 block text-sm font-bold text-[#25213d]"
                >
                  Full Name
                </label>
                <input
                  id="borrower-profile-name"
                  type="text"
                  value={profileName}
                  onChange={(e) => {
                    setProfileName(e.target.value);
                    setProfileError("");
                    setProfileMessage("");
                  }}
                  required
                  className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm text-[#25213d] outline-none transition focus:border-[#6954d1]"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label
                  htmlFor="borrower-profile-email"
                  className="mb-2 block text-sm font-bold text-[#25213d]"
                >
                  Email Address
                </label>
                <input
                  id="borrower-profile-email"
                  type="email"
                  value={profileEmail}
                  onChange={(e) => {
                    setProfileEmail(e.target.value);
                    setProfileError("");
                    setProfileMessage("");
                  }}
                  required
                  className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm text-[#25213d] outline-none transition focus:border-[#6954d1]"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#25213d]">
                  Saved Pickup Location
                </label>
                <div className="flex flex-col gap-3 rounded-xl border border-[#e9e6f3] bg-[#faf9ff] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="min-w-0 text-sm leading-relaxed text-[#85829d]">
                    {borrowerLocation || "No pickup location saved yet."}
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenLocationModal}
                    className="shrink-0 rounded-xl border border-[#6954d1] px-4 py-2.5 text-sm font-bold text-[#6954d1] transition hover:bg-[#f0ecff]"
                  >
                    {borrowerLocation ? "Edit Location" : "Add Location"}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>

          <section className="mb-6 rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-extrabold text-[#25213d]">
                Change Password
              </h2>
              <p className="mt-2 text-sm text-[#85829d]">
                Choose a new password to keep your account secure.
              </p>
            </div>

            {passwordError && (
              <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                {passwordError}
              </p>
            )}

            {passwordMessage && (
              <p className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                {passwordMessage}
              </p>
            )}

            <form onSubmit={handleChangePassword} className="space-y-5">
              <div>
                <label
                  htmlFor="borrower-current-password"
                  className="mb-2 block text-sm font-bold text-[#25213d]"
                >
                  Current Password
                </label>
                <input
                  id="borrower-current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setPasswordError("");
                    setPasswordMessage("");
                  }}
                  required
                  className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm outline-none focus:border-[#6954d1]"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label
                  htmlFor="borrower-new-password"
                  className="mb-2 block text-sm font-bold text-[#25213d]"
                >
                  New Password
                </label>
                <input
                  id="borrower-new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordError("");
                    setPasswordMessage("");
                  }}
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm outline-none focus:border-[#6954d1]"
                  placeholder="Enter new password"
                />
              </div>

              <div>
                <label
                  htmlFor="borrower-confirm-password"
                  className="mb-2 block text-sm font-bold text-[#25213d]"
                >
                  Confirm New Password
                </label>
                <input
                  id="borrower-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordError("");
                    setPasswordMessage("");
                  }}
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm outline-none focus:border-[#6954d1]"
                  placeholder="Confirm new password"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-[#e9e6f3] bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#25213d]">
                  Account Role
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                  You are currently using BorrowBetter as a Borrower. You can
                  use the same account as a Lender whenever you want.
                </p>
                <span className="mt-4 inline-flex rounded-full bg-[#f0ecff] px-4 py-2 text-sm font-bold text-[#6954d1]">
                  Current role: Borrower
                </span>
              </div>

              <button
                type="button"
                onClick={handleSwitchRole}
                disabled={switchingRole}
                className="shrink-0 rounded-xl bg-[#6954d1] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {switchingRole ? "Switching..." : "Switch to Lender →"}
              </button>
            </div>

            <p className="mt-5 rounded-xl bg-[#f8f6ff] px-4 py-3 text-xs leading-relaxed text-[#77758e]">
              Switching roles will not create another account or delete your
              borrower information, bookings or messages. Your Admin account
              role is not changed by this option.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
