import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/diet", label: "Diet" },
];

function NavBar() {
  return (
    <header className="border-b border-glu-rule bg-glu-page/80 backdrop-blur">
      <nav className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
        <NavLink to="/" className="font-display text-lg font-extrabold tracking-tight text-glu-frame">
          GlucoseTrack
        </NavLink>
        <ul className="flex gap-1 text-sm">
          {links.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-glu-frame ${
                    isActive ? "bg-glu-band font-medium text-glu-ink" : "text-glu-muted hover:text-glu-ink"
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export default NavBar;
