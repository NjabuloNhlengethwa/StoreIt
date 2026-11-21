"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./Navbar.css";

import {
  Home,
  Cloud,
  Settings,
  LogOut,
  FileQuestionMarkIcon,
  Search,
} from "lucide-react";

import { useApp } from "../lib/context/AppContex";
import Image from "next/image";
import SearchOverlay from "./SearchOverlay";

const links = [
  { href: "/home", label: "Home", icon: <Home size="20px" /> },
  { href: "/cloud", label: "Cloud", icon: <Cloud size="20px" /> },
  { href: "/settings", label: "Settings", icon: <Settings size="20px" /> },
];

export default function Navbar() {
  const [navSize, setNavSize] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const pathname = usePathname();
  const [toggleOverlay, settoggleOverlay] = useState(false);

  const { user, logout } = useApp();

  // CLOSE THE POP UP WHEN CLICKING OUTSIDE IT OR PRESSING ESCAPE
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  console.log(user);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  return (
    <>
      <div className="background_accent1"></div>
      <div className="background_accent2"></div>
      <div className={`${navSize ? "smaller_nav" : ""} nav_bar`}>
        <p className="logo_nav">StoreIt</p>

        {user && (
          <nav className="nav_links">
            {links.map((link) => {
              if (link.href === "/settings" && user.profile?.role !== "ADMIN") {
                return null;
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav_link ${pathname === link.href ? "active" : ""}`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              );
            })}
            <div className="nav_link" onClick={() => settoggleOverlay(true)}>
              <span>
                <Search /> Search
              </span>
            </div>
          </nav>
        )}

        <div className="profile_menu" ref={menuRef}>
          {user ? (
            <>
              <button
                className="login_button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <div className="profile_icon">
                  {/* {user && (
                    <Image
                      src={user?.profile?.profile?.avatar_url}
                      alt="profile image"
                      width={500}
                      height={300}
                    />
                  )} */}
                </div>
                <p>{user.profile?.username ?? user.email}</p>
              </button>

              <div
                className={`nav_pop_up ${menuOpen ? "open" : ""}`}
                role="menu"
              >
                <button
                  className="pop_up_item"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  <LogOut size={20} />
                  Log out
                </button>

                <button className="pop_up_item" role="menuitem">
                  <FileQuestionMarkIcon size={20} />
                  {"I don't know yet"}
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => {
                setNavSize(true);
              }}
              className="login_button"
            >
              <p>{!navSize ? "Log in with Google" : "Let's get started"}</p>
            </button>
          )}
        </div>
        {toggleOverlay && <SearchOverlay settoggleOverlay={settoggleOverlay} />}
      </div>
    </>
  );
}
