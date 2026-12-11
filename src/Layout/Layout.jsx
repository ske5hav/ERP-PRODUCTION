
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import "./Layour.css";

function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => {
    setMenuOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="erp-layout">
      {menuOpen && (
        <div className="sidebar-overlay" onClick={closeMenu}></div>
      )}
      <aside className={`sidebar ${menuOpen ? "show-sidebar" : ""}`}>
        <div className="brand">
          <h2>ARYAN <span>ERP</span></h2>
          <p>Production Management</p>
        </div>
        <nav className="sidebar-menu">
          <NavLink to="/" end><span>▦</span> Dashboard</NavLink>
          <NavLink to="/orders"><span>▤</span> Client Orders</NavLink>
          <NavLink to="/planning"><span>◷</span> Production Planning</NavLink>
          <NavLink to="/gantt"><span>▥</span> Gantt Chart</NavLink>
          <NavLink to="/departments"><span>⚙</span> Departments</NavLink>
          <NavLink to="/delays"><span>⚠</span> Delays & Issues</NavLink>
          <NavLink to="/reports"><span>▧</span> Reports</NavLink>
        </nav>
        <div className="sidebar-footer">
          <p>ARYAN APPARELS PVT. LTD.</p>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={toggleMenu}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              ☰
            </button>
            <h3>Production ERP</h3>
          </div>
          <div className="topbar-user">
            <div className="user-avatar">PM</div>
            <div className="user-info">
              <strong>Planning Manager</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default Layout;
