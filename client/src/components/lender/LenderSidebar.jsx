
const menuItems = [
  { name: "My Items", icon: "▤" },
  { name: "Add an item", icon: "＋" },
  { name: "Booking requests", icon: "▣" },
  { name: "Messages", icon: "☎" },
  { name: "Delivery management", icon: "⇄" },
  { name: "Borrower reviews", icon: "☆" },
  { name: "My profile", icon: "◉" },
];

function LenderSidebar({ activePage, setActivePage }) {
  return (
    <aside className="flex h-screen min-h-0 w-72 shrink-0 flex-col overflow-y-auto overscroll-contain border-r border-[#e9e7f2] bg-white">

      {/* BorrowBetter Logo */}
      <div className="flex h-[126px] shrink-0 items-center gap-4 border-b border-[#e9e7f2] px-6">
        <div className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-gradient-to-br from-[#9279ed] to-[#6552c9] text-2xl font-extrabold text-white">
          B
        </div>

        <h1 className="text-[23px] font-extrabold tracking-tight text-[#25213d]">
          BorrowBetter
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-8">
        <p className="mb-5 px-4 text-[13px] font-extrabold tracking-[2px] text-[#aaa6bd]">
          LENDER WORKSPACE
        </p>

        <div className="space-y-2">
          {menuItems.map((item) => {
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setActivePage(item.name)}
                className={`flex min-h-[66px] w-full items-center gap-5 rounded-2xl px-5 text-left text-[16px] font-medium transition-colors duration-200 ${
                  isActive
                    ? "bg-[#f0ecff] text-[#6954d1]"
                    : "text-[#77758e] hover:bg-[#f8f7fc] hover:text-[#6954d1]"
                }`}
              >
                <span className="flex w-5 shrink-0 items-center justify-center text-[22px]">
                  {item.icon}
                </span>

                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}

export default LenderSidebar;
