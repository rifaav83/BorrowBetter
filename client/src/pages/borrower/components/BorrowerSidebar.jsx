export default function BorrowerSidebar({ activePage, onNavigate }) {
  return (
      <aside className="hidden h-screen w-64 shrink-0 border-r border-[#e9e6f3] bg-white md:sticky md:top-0 md:flex md:flex-col">
        <div className="border-b border-[#e9e6f3] px-6 py-7">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#25213d]">
            <span className="mr-2 text-[#6954d1]">B.</span>
            BorrowBetter
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-8">
          <p className="mb-5 px-3 text-xs font-extrabold tracking-[2px] text-[#aaa6bc]">
            BORROWER WORKSPACE
          </p>

          {[
            { name: "Browse Items", icon: "⌕" },
            { name: "My Bookings", icon: "▣" },
            { name: "Rental Cart", icon: "🛒" },
            { name: "Messages", icon: "✉" },
            { name: "Reviews & Trust", icon: "☆" },
            { name: "My Profile", icon: "◉" },
          ].map((page) => (
            <button
              key={page.name}
              type="button"
              onClick={() => onNavigate(page.name)}
              className={`mb-2 flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left font-semibold transition ${
                activePage === page.name
                  ? "bg-[#f0ecff] text-[#6954d1]"
                  : "text-[#85829d] hover:bg-[#f8f7fc]"
              }`}
            >
              <span className="text-xl">{page.icon}</span>
              {page.name}
            </button>
          ))}
        </div>

        <div className="m-4 rounded-2xl bg-[#f3f0ff] p-5">
          <h3 className="font-bold text-[#25213d]">Need a hand?</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
            Discover useful items and rent them easily with BorrowBetter.
          </p>
        </div>
      </aside>

  );
}
