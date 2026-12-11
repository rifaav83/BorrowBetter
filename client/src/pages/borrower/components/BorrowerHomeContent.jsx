
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import BorrowerSidebar from "./BorrowerSidebar";
import BrowseItemsPage from "./BrowseItemsPage";
import MyBookingsPage from "./MyBookingsPage";
import ReviewsTrustPage from "./ReviewsTrustPage";
import MyProfilePage from "./MyProfilePage";
import Messages from "../../../components/messages/Messages";
import {
  MapClickHandler,
  MapCenterUpdater,
} from "./LocationMapHelpers";

export default function BorrowerHomeContent(props) {
  const {
    activePage,
    setActivePage,
    setSelectedItem,
    setSelectedDates,
    setShowCalendar,

    search,
    setSearch,
    handleNormalSearch,

    handleOpenLocationModal,
    profileLocationLoading,
    borrowerLocation,
    setBorrowerLocation,
    showLocationModal,
    setShowLocationModal,
    setLocationError,
    handleUseCurrentLocation,
    locationLoading,
    borrowerMapPosition,
    handleBorrowerMapClick,
    borrowerLatitude,
    borrowerLongitude,
    locationError,
    handleSaveBorrowerLocation,
    locationSaving,
    locationSavedMessage,
    setLocationSavedMessage,

    showPaymentModal,
    setShowPaymentModal,
    setPaymentError,
    paymentLoading,
    selectedBookingForPayment,
    paymentPhone,
    setPaymentPhone,
    paymentError,
    handleContinueToPayment,

    selectedItem,
    showCalendar,
    selectedDates,
    reservedDates,
    blockedDates,
    calendarDays,
    currentMonth,
    today,
    handlePreviousMonth,
    handleNextMonth,
    handleDateClick,
    formatDateKey,
    handleMessageLender,
    messageStarting,
    messageStartError,
    handleRequestBooking,
    bookingLoading,
    bookingError,
    bookingMessage,
    totalBookingAmount,
    getMapUrl,

    itemReviewsLoading,
    itemReviewsError,
    itemReviews,
    formatReviewDate,

    loading,
    error,
    filteredItems,

    aiQuery,
    setAiQuery,
    aiError,
    setAiError,
    aiMessage,
    setAiMessage,
    aiItems,
    setAiItems,
    handleAiSearch,
    aiLoading,
    isAiMode,
    aiMatchedCount,

    categories,
    selectedCategory,
    handleCategoryChange,
    handleViewDetails,

    paymentMessage,
    bookingsLoading,
    bookingsError,
    myBookings,
    fetchMyBookings,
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

    selectedConversationId,

    reviewsLoading,
    reviewsError,
    myReviews,

    profileLoading,
    profileError,
    setProfileError,
    profileMessage,
    setProfileMessage,
    profileName,
    setProfileName,
    profileEmail,
    setProfileEmail,
    savingProfile,
    handleSaveProfile,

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
  } = props;

  return (
    <div className="flex min-h-screen bg-[#f7f6fc]">
      <BorrowerSidebar
        activePage={activePage}
        onNavigate={(pageName) => {
          setActivePage(pageName);
          setSelectedItem(null);
          setSelectedDates([]);
          setShowCalendar(false);
        }}
      />

      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        {/* Top Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e9e6f3] bg-white px-5 py-5 md:px-8">
          <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#e9e6f3] bg-[#f9f8fc] px-4 py-3 md:max-w-xl">
            <span className="mr-3 text-lg text-[#85829d]">⌕</span>
            <input
              type="text"
              value={search}
              onChange={(e) => handleNormalSearch(e.target.value)}
              placeholder="Search cameras, tools, electronics..."
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[#aaa6bc]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleOpenLocationModal}
              className="flex max-w-[220px] items-center gap-2 rounded-xl border border-[#e9e6f3] px-4 py-3 text-sm font-semibold text-[#6954d1] transition hover:bg-[#f8f7fc]"
            >
              <span>📍</span>
              <span className="truncate">
                {profileLocationLoading
                  ? "Loading Location..."
                  : borrowerLocation
                    ? "Edit Location"
                    : "Add Location"}
              </span>
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="rounded-xl border border-[#e9e6f3] p-3 text-[#6954d1] hover:bg-[#f8f7fc]"
            >
              ♧
            </button>

            <div className="flex items-center gap-2 rounded-xl border border-[#e9e6f3] px-3 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eae4ff] font-bold text-[#6954d1]">
                B
              </div>
              <span className="hidden text-sm font-semibold text-[#25213d] sm:block">
                Borrower
              </span>
            </div>
          </div>
        </header>

        {/* Add / Edit Location Popup */}
        {showLocationModal && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl md:p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#25213d] md:text-2xl">
                    {borrowerLocation
                      ? "Your Pickup Location"
                      : "Add Your Location"}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                    Select your location on the map or use your current
                    location. The lender will be able to see this location when
                    you send a booking request.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowLocationModal(false);
                    setLocationError("");
                  }}
                  aria-label="Close location popup"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f0ff] text-lg font-bold text-[#6954d1] hover:bg-[#e9e3ff]"
                >
                  ×
                </button>
              </div>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locationLoading}
                className="mb-4 rounded-xl bg-[#6954d1] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {locationLoading
                  ? "Getting Location..."
                  : "📍 Use Current Location"}
              </button>

              <div className="overflow-hidden rounded-2xl border border-[#e9e6f3]">
                <MapContainer
                  key={`${borrowerMapPosition[0]}-${borrowerMapPosition[1]}`}
                  center={borrowerMapPosition}
                  zoom={borrowerLocation ? 16 : 13}
                  scrollWheelZoom={true}
                  style={{ height: "320px", width: "100%", zIndex: 0 }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <MapClickHandler onMapClick={handleBorrowerMapClick} />

                  <MapCenterUpdater position={borrowerMapPosition} />

                  {borrowerLatitude !== null &&
                    borrowerLongitude !== null && (
                      <Marker
                        position={[borrowerLatitude, borrowerLongitude]}
                      />
                    )}
                </MapContainer>
              </div>

              <p className="mt-2 text-xs text-[#85829d]">
                Click anywhere on the map to choose your location.
              </p>

              {locationLoading && (
                <p className="mt-3 text-sm font-semibold text-[#6954d1]">
                  Finding your address...
                </p>
              )}

              <div className="mt-5">
                <label
                  htmlFor="borrower-pickup-location"
                  className="mb-2 block text-sm font-bold text-[#25213d]"
                >
                  Your Address
                </label>

                <textarea
                  id="borrower-pickup-location"
                  value={borrowerLocation}
                  onChange={(e) => {
                    setBorrowerLocation(e.target.value);
                    setLocationError("");
                    setLocationSavedMessage("");
                  }}
                  rows={3}
                  placeholder="Select a location on the map to get your address, or edit the address here..."
                  className="w-full resize-none rounded-xl border border-[#e9e6f3] bg-[#faf9ff] px-4 py-3 text-sm leading-relaxed text-[#25213d] outline-none transition focus:border-[#6954d1]"
                />
              </div>

              {borrowerLatitude !== null &&
                borrowerLongitude !== null && (
                  <p className="mt-3 text-xs text-[#85829d]">
                    Latitude: {Number(borrowerLatitude).toFixed(6)}
                    {" | "}
                    Longitude: {Number(borrowerLongitude).toFixed(6)}
                  </p>
                )}

              {locationError && (
                <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                  {locationError}
                </p>
              )}

              {locationSavedMessage && (
                <p className="mt-3 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                  {locationSavedMessage}
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowLocationModal(false);
                    setLocationError("");
                  }}
                  className="rounded-xl border border-[#e9e6f3] px-5 py-3 text-sm font-bold text-[#85829d] transition hover:bg-[#f8f7fc]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveBorrowerLocation}
                  disabled={
                    locationSaving ||
                    locationLoading ||
                    !borrowerLocation.trim() ||
                    borrowerLatitude === null ||
                    borrowerLongitude === null
                  }
                  className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {locationSaving ? "Saving..." : "Save Location"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cashfree Phone Number Popup */}
        {showPaymentModal && (
          <div className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl md:p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#25213d]">
                    Complete Your Payment
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                    Enter your mobile number to continue to the secure Cashfree
                    payment page.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!paymentLoading) {
                      setShowPaymentModal(false);
                      setPaymentError("");
                    }
                  }}
                  disabled={paymentLoading}
                  aria-label="Close payment popup"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f0ff] text-lg font-bold text-[#6954d1] hover:bg-[#e9e3ff] disabled:opacity-50"
                >
                  ×
                </button>
              </div>

              {selectedBookingForPayment && (
                <div className="mb-5 rounded-2xl bg-[#f8f6ff] p-4">
                  <p className="text-sm font-semibold text-[#85829d]">
                    Amount to pay
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#6954d1]">
                    ₹
                    {Number(
                      selectedBookingForPayment.totalAmount || 0
                    ).toLocaleString("en-IN")}
                  </p>
                </div>
              )}

              <label
                htmlFor="payment-phone"
                className="mb-2 block text-sm font-bold text-[#25213d]"
              >
                Mobile Number
              </label>

              <div className="flex overflow-hidden rounded-xl border border-[#e9e6f3] focus-within:border-[#6954d1]">
                <span className="flex items-center border-r border-[#e9e6f3] bg-[#f8f7fc] px-4 text-sm font-bold text-[#25213d]">
                  +91
                </span>

                <input
                  id="payment-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={paymentPhone}
                  onChange={(e) => {
                    setPaymentPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10)
                    );
                    setPaymentError("");
                  }}
                  placeholder="10-digit mobile number"
                  disabled={paymentLoading}
                  className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
                />
              </div>

              <p className="mt-2 text-xs text-[#85829d]">
                This number will be used for this payment. It will not change
                your profile or signup details.
              </p>

              {paymentError && (
                <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                  {paymentError}
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowPaymentModal(false);
                    setPaymentError("");
                  }}
                  disabled={paymentLoading}
                  className="rounded-xl border border-[#e9e6f3] px-5 py-3 text-sm font-bold text-[#85829d] hover:bg-[#f8f7fc] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleContinueToPayment}
                  disabled={paymentLoading || paymentPhone.length !== 10}
                  className="rounded-xl bg-[#6954d1] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {paymentLoading ? "Please wait..." : "Continue to Pay"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <div className="px-5 py-8 md:px-8 md:py-10">
          {activePage === "Browse Items" ? (
            <BrowseItemsPage
              selectedItem={selectedItem}
              setSelectedItem={setSelectedItem}
              setSelectedDates={setSelectedDates}
              setShowCalendar={setShowCalendar}
              showCalendar={showCalendar}
              selectedDates={selectedDates}
              reservedDates={reservedDates}
              blockedDates={blockedDates}
              calendarDays={calendarDays}
              currentMonth={currentMonth}
              today={today}
              handlePreviousMonth={handlePreviousMonth}
              handleNextMonth={handleNextMonth}
              handleDateClick={handleDateClick}
              formatDateKey={formatDateKey}
              handleMessageLender={handleMessageLender}
              messageStarting={messageStarting}
              messageStartError={messageStartError}
              handleRequestBooking={handleRequestBooking}
              bookingLoading={bookingLoading}
              profileLocationLoading={profileLocationLoading}
              bookingError={bookingError}
              bookingMessage={bookingMessage}
              totalBookingAmount={totalBookingAmount}
              getMapUrl={getMapUrl}
              itemReviewsLoading={itemReviewsLoading}
              itemReviewsError={itemReviewsError}
              itemReviews={itemReviews}
              formatReviewDate={formatReviewDate}
              loading={loading}
              error={error}
              filteredItems={filteredItems}
              search={search}
              setSearch={setSearch}
              handleNormalSearch={handleNormalSearch}
              aiQuery={aiQuery}
              setAiQuery={setAiQuery}
              aiError={aiError}
              setAiError={setAiError}
              aiMessage={aiMessage}
              setAiMessage={setAiMessage}
              aiItems={aiItems}
              setAiItems={setAiItems}
              handleAiSearch={handleAiSearch}
              aiLoading={aiLoading}
              isAiMode={isAiMode}
              aiMatchedCount={aiMatchedCount}
              categories={categories}
              selectedCategory={selectedCategory}
              handleCategoryChange={handleCategoryChange}
              handleViewDetails={handleViewDetails}
            />
          ) : activePage === "My Bookings" ? (
            <MyBookingsPage
              paymentMessage={paymentMessage}
              bookingsLoading={bookingsLoading}
              bookingsError={bookingsError}
              myBookings={myBookings}
              fetchMyBookings={fetchMyBookings}
              setActivePage={setActivePage}
              formatBookingDate={formatBookingDate}
              formatPaymentDeadline={formatPaymentDeadline}
              getBookingStatusStyle={getBookingStatusStyle}
              handleOpenPaymentModal={handleOpenPaymentModal}
              reviewedBookingIds={reviewedBookingIds}
              itemReviewMessages={itemReviewMessages}
              itemReviewForms={itemReviewForms}
              handleItemReviewInputChange={handleItemReviewInputChange}
              itemReviewSubmitting={itemReviewSubmitting}
              handleSubmitItemReview={handleSubmitItemReview}
            />
          ) : activePage === "Messages" ? (
            <Messages
              currentRole="borrower"
              initialConversationId={selectedConversationId}
            />
          ) : activePage === "Reviews & Trust" ? (
            <ReviewsTrustPage
              reviewsLoading={reviewsLoading}
              reviewsError={reviewsError}
              myReviews={myReviews}
              formatReviewDate={formatReviewDate}
              setActivePage={setActivePage}
            />
          ) : activePage === "My Profile" ? (
            <MyProfilePage
              profileLoading={profileLoading}
              profileError={profileError}
              setProfileError={setProfileError}
              profileMessage={profileMessage}
              setProfileMessage={setProfileMessage}
              profileName={profileName}
              setProfileName={setProfileName}
              profileEmail={profileEmail}
              setProfileEmail={setProfileEmail}
              savingProfile={savingProfile}
              handleSaveProfile={handleSaveProfile}
              borrowerLocation={borrowerLocation}
              handleOpenLocationModal={handleOpenLocationModal}
              setPasswordError={setPasswordError}
              setPasswordMessage={setPasswordMessage}
              setCurrentPassword={setCurrentPassword}
              setNewPassword={setNewPassword}
              setConfirmPassword={setConfirmPassword}
              passwordError={passwordError}
              passwordMessage={passwordMessage}
              changingPassword={changingPassword}
              handleChangePassword={handleChangePassword}
              currentPassword={currentPassword}
              newPassword={newPassword}
              confirmPassword={confirmPassword}
              switchingRole={switchingRole}
              handleSwitchRole={handleSwitchRole}
            />
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-5 text-center">
              <h2 className="text-xl font-bold text-[#25213d]">
                Page not found
              </h2>

              <button
                type="button"
                onClick={() => setActivePage("Browse Items")}
                className="mt-5 rounded-xl bg-[#6954d1] px-6 py-3 font-bold text-white hover:bg-[#5843bb]"
              >
                Browse Items
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
