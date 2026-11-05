"use client";

import Image from "next/image";
import styles from "./page.module.css";
import "./home_page.css";
import { useState } from "react";
import { Upload, Folder, Monitor, Eye, EyeClosed } from "lucide-react";

export default function Home() {
  const [navSize, setNavSize] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const info_cards = [
    {
      icon: <Upload size={24} />,
      tag: "Upload",
      descr: "Drop in files from any device and they're saved straight away.",
    },
    {
      icon: <Folder size={24} />,
      tag: "Organize",
      descr: "Keep everything in folders you name and find it again fast.",
    },
    {
      icon: <Monitor size={24} />,
      tag: "Access anywhere",
      descr: "Open your files from your phone, laptop or any browser.",
    },
  ];

  return (
    <div>
      <div className="background_accent"></div>
      <div className="background_accent"></div>

      <main>
        <div className={`${navSize ? "smaller_nav" : ""} nav_bar`}>
          <p className="logo_nav">StoreIt</p>

          <button
            onClick={() => {
              setNavSize(true);
            }}
            className="login_button"
          >
            {!navSize ? "Log in with Google" : "Let's get started"}
          </button>
        </div>

        <div className="home_body">
          <div className="left_column">
            <span>Your files.</span>
            <span>Your cloud.</span>
            <p>Private storage, built by me, for me.</p>
          </div>
          <div className="right_column">
            <div className="login_container">
              <h3>Log in</h3>
              <p className="login_subtitle">Pick up where you left off.</p>

              <div className="input_group">
                <label>Email</label>
                <input type="email" placeholder="handsome@example.com" />
              </div>

              <div className="input_group">
                <label>Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                />
                <div
                  type="button"
                  className="password_toggle_btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <Eye size={20} /> : <EyeClosed size={20} />}
                </div>
              </div>

              <div className="form_footer_row">
                <label className="remember_me">
                  <input type="checkbox" defaultChecked />
                  <span className="checkbox_custom"></span>
                  Keep me logged on
                </label>
                <a href="#" className="forgot_link">
                  Forgot password? Really?
                </a>
              </div>

              <button className="submit_btn">Log in</button>
            </div>
          </div>
        </div>

        <div className="horizontal_divider"></div>

        <div className="info_cards_display">
          {info_cards.map((card, index) => {
            return (
              <div key={index} className="info_card">
                <div className="icon_wrapper">{card.icon}</div>
                <h4>{card.tag}</h4>
                <p>{card.descr}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
