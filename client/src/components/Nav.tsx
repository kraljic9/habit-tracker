import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

interface NavProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/analysis", label: "Analysis" },
  { to: "/community", label: "Community" },
  { to: "/settings", label: "Settings" },
];

function Nav({ isOpen: controlledOpen, onClose: controlledClose }: NavProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const location = useLocation();

  const isDrawerOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const closeDrawer = () => {
    if (controlledClose) {
      controlledClose();
    } else {
      setInternalOpen(false);
    }
  };

  useEffect(() => {
    if (controlledOpen === undefined) {
      setInternalOpen(false);
    } else if (controlledOpen && controlledClose) {
      controlledClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const renderNavContent = (showCloseButton = false) => (
    <div className="flex h-full flex-col gap-6 sm:gap-8">
      <div className="flex items-center justify-between px-1 sm:px-2">
        <div className="flex items-center gap-3">
          <span
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--text-on-accent)",
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold shadow-md"
          >
            H
          </span>
          <p
            style={{ color: "var(--text-primary)" }}
            className="text-lg sm:text-xl font-bold tracking-tight"
          >
            Habitly
          </p>
        </div>

        {showCloseButton && (
          <button
            type="button"
            onClick={closeDrawer}
            style={{
              color: "var(--text-secondary)",
              backgroundColor: "var(--bg-child)",
              borderColor: "var(--border-child)",
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-bold transition hover:opacity-85 cursor-pointer lg:hidden"
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1.5 sm:gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={closeDrawer}
            style={({ isActive }) =>
              isActive
                ? {
                    backgroundColor:
                      "color-mix(in srgb, var(--accent-primary) 14%, transparent)",
                    borderColor:
                      "color-mix(in srgb, var(--accent-primary) 35%, transparent)",
                    color: "var(--accent-primary)",
                  }
                : {
                    color: "var(--text-secondary)",
                    borderColor: "transparent",
                  }
            }
            className="flex min-h-[42px] items-center gap-3 rounded-xl border px-3.5 sm:px-4 py-2 text-sm font-semibold transition-all hover:opacity-90"
          >
            {({ isActive }) => (
              <>
                <span
                  style={{
                    backgroundColor: isActive
                      ? "var(--accent-primary)"
                      : "var(--text-secondary)",
                  }}
                  className={`h-2 w-2 shrink-0 rounded-full transition-opacity ${
                    isActive ? "opacity-100" : "opacity-50"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      {/* Mobile & Tablet Top Bar */}
      <div
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-card)",
          color: "var(--text-primary)",
        }}
        className="sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 transition-colors lg:hidden"
      >
        <div className="flex items-center gap-2.5">
          <span
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--text-on-accent)",
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold shadow-md"
          >
            H
          </span>
          <span className="text-base font-bold tracking-tight">Habitly</span>
        </div>

        <button
          type="button"
          onClick={() =>
            controlledOpen !== undefined
              ? undefined
              : setInternalOpen((prev) => !prev)
          }
          style={{
            backgroundColor: "var(--bg-child)",
            borderColor: "var(--border-child)",
            color: "var(--text-primary)",
          }}
          className="flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-semibold transition hover:opacity-85 cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={isDrawerOpen}
        >
          ☰
        </button>
      </div>

      {/* Mobile & Tablet Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-40 flex lg:hidden transition-opacity duration-300 ${
          isDrawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isDrawerOpen}
      >
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 ${
            isDrawerOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={closeDrawer}
        />
        <aside
          style={{
            backgroundColor: "var(--bg-card)",
            borderColor: "var(--border-card)",
            color: "var(--text-primary)",
          }}
          className={`relative z-10 flex w-64 max-w-[80vw] flex-col border-r p-4 sm:p-6 shadow-2xl transform transition-transform duration-300 ease-out ${
            isDrawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {renderNavContent(true)}
        </aside>
      </div>

      {/* Desktop Fixed Sidebar */}
      <aside
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-card)",
          color: "var(--text-primary)",
        }}
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:min-h-screen lg:flex-col lg:border-r lg:p-6 transition-colors"
      >
        {renderNavContent(false)}
      </aside>
    </>
  );
}

export default Nav;