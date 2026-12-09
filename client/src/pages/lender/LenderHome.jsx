
import { useEffect, useState } from "react";
import LenderSidebar from "../../components/lender/LenderSidebar";
import AddItem from "./AddItem";
import BookingRequests from "./BookingRequests";
function LenderHome() {
  const [activePage, setActivePage] = useState("My Items");

  // Store items received from the backend
  const [items, setItems] = useState([]);

  // Track the current image index for each item
  const [activeImageIndexes, setActiveImageIndexes] = useState({});

  // Track loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch the logged-in lender's items
  useEffect(() => {
    const fetchMyItems = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/items/my-items",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch your items"
          );
        }

        setItems(data.items || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyItems();
  }, []);

  // Navigate to Add an item section
  const handleAddItem = () => {
    setActivePage("Add an item");
  };

  // Show the next image
  const handleNextImage = (itemId, totalImages) => {
    setActiveImageIndexes((prevIndexes) => {
      const currentIndex = prevIndexes[itemId] || 0;

      return {
        ...prevIndexes,
        [itemId]: Math.min(currentIndex + 1, totalImages - 1),
      };
    });
  };

  // Show the previous image
  const handlePreviousImage = (itemId, totalImages) => {
    setActiveImageIndexes((prevIndexes) => {
      const currentIndex = prevIndexes[itemId] || 0;

      return {
        ...prevIndexes,
        [itemId]: Math.max(currentIndex - 1, 0),
      };
    });
  };

  return (
    <div className="flex min-h-screen bg-[#f7f6fc]">

      {/* Left Sidebar */}
      <LenderSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main Content */}
      <main className="h-screen min-w-0 flex-1 overflow-y-auto px-8 py-10 md:px-12">

        {activePage === "My Items" ? (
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

              // Loading State
              <div className="flex min-h-[330px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white">
                <p className="text-lg font-semibold text-[#85829d]">
                  Loading your items...
                </p>
              </div>

            ) : error ? (

              // Error State
              <div className="flex min-h-[330px] items-center justify-center rounded-3xl border border-[#e9e6f3] bg-white px-6">
                <p className="text-center font-semibold text-red-500">
                  {error}
                </p>
              </div>

            ) : items.length === 0 ? (

              // Empty State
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

              // Display Item Cards
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

                {items.map((item) => {
                  const totalImages = item.images?.length || 0;
                  const activeIndex = activeImageIndexes[item._id] || 0;

                  // Create Google Maps link using saved coordinates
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

                            {/* Image Navigation Arrows */}
                            {totalImages > 1 && (
                              <>
                                {/* Previous Image - Hide on First Image */}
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

                                {/* Next Image - Hide on Last Image */}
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

                                {/* Image Counter */}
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

                        {/* Pickup Location */}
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

                      </div>

                    </div>
                  );
                })}

              </div>

            )}

          </>

       ) : activePage === "Add an item" ? (

  // Add Item Page
  <AddItem />

) : activePage === "Booking requests" ? (

  // Booking Requests Page
  <BookingRequests />

) : (

          // Other Sidebar Sections (Temporary Placeholder)
          <div>
            <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
              LENDER WORKSPACE
            </p>

            <h1 className="text-3xl font-extrabold text-[#25213d]">
              {activePage}
            </h1>

            <p className="mt-3 text-[#85829d]">
              We will build this section next.
            </p>
          </div>

        )}

      </main>
    </div>
  );
}

export default LenderHome;     
