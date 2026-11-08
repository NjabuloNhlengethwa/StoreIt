"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./Navbar.css";

import { Home, Cloud, Settings } from "lucide-react";

import { useApp } from "../context/AppContex";

const links = [
  { href: "/home", label: "Home", icon: <Home size="20px" /> },
  { href: "/cloud", label: "Cloud", icon: <Cloud size="20px" /> },
  { href: "/settings", label: "Settings", icon: <Settings size="20px" /> },
];

export default function Navbar() {
  const [navSize, setNavSize] = useState(false);
  const pathname = usePathname();

  const { user, logout } = useApp();

  // const logoutUser = () => {

  // };

  return (
    <>
      <div className="background_accent1"></div>
      <div className="background_accent2"></div>
      <div className={`${navSize ? "smaller_nav" : ""} nav_bar`}>
        <p className="logo_nav">StoreIt</p>

        {user && (
          <nav className="nav_links">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav_link ${pathname === link.href ? "active" : ""}`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </nav>
        )}
        <div>
          {user ? (
            <button className="login_button" onClick={() => logout()}>
              <div className="profile_icon"></div>
              <p>{"Njabulo"}</p>
            </button>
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
      </div>
    </>
  );
}
