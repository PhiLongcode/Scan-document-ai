"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin", label: "Đối soát", icon: "📋" },
  { href: "/admin/template-editor", label: "Template", icon: "🔧" },
  { href: "/", label: "Trang chủ", icon: "🏠" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-text">SD</span>
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? "sidebar-link-active" : ""}`}
              title={item.label}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <style jsx>{`
        .sidebar {
          width: 60px;
          min-height: 100vh;
          background: var(--color-sidebar-bg);
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-3) 0;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 50;
          transition: width 0.2s ease;
        }
        .sidebar:hover {
          width: 160px;
        }
        .sidebar-logo {
          width: 36px;
          height: 36px;
          border-radius: var(--border-radius-sm);
          background: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: var(--space-6);
          flex-shrink: 0;
        }
        .sidebar-logo-text {
          color: #fff;
          font-weight: 700;
          font-size: 14px;
        }
        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          width: 100%;
          padding: 0 var(--space-2);
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2);
          border-radius: var(--border-radius-sm);
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          transition: background 0.15s ease, color 0.15s ease;
          overflow: hidden;
          white-space: nowrap;
        }
        .sidebar-link:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
          text-decoration: none;
          filter: none;
        }
        .sidebar-link-active {
          background: rgba(255, 255, 255, 0.15);
          color: #fff;
        }
        .sidebar-icon {
          font-size: 18px;
          flex-shrink: 0;
          width: 28px;
          text-align: center;
        }
        .sidebar-label {
          font-size: 12px;
          font-weight: 500;
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .sidebar:hover .sidebar-label {
          opacity: 1;
        }
        @media (max-width: 768px) {
          .sidebar {
            width: 100%;
            min-height: auto;
            height: 56px;
            flex-direction: row;
            position: fixed;
            bottom: 0;
            top: auto;
            padding: 0 var(--space-4);
            justify-content: space-around;
          }
          .sidebar:hover {
            width: 100%;
          }
          .sidebar-logo {
            display: none;
          }
          .sidebar-nav {
            flex-direction: row;
            gap: 0;
            justify-content: space-around;
            width: 100%;
            padding: 0;
          }
          .sidebar-link {
            flex-direction: column;
            gap: 2px;
            padding: var(--space-1) var(--space-2);
          }
          .sidebar-label {
            opacity: 1;
            font-size: 10px;
          }
          .sidebar:hover .sidebar-label {
            opacity: 1;
          }
        }
      `}</style>
    </aside>
  );
}
