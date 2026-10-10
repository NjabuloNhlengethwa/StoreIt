'use client'

import Image from "next/image";
import styles from "./page.module.css";
import './home_page.css'
import { useState } from "react";

export default function Home() {

  const [navSize, setNavSize] = useState(false)
  return (
    <div>
      <div className="background_accent"></div>
      <div className="background_accent"></div>

      <main>
        <div className={`${navSize ? "smaller_nav" : ""} nav_bar`}>
          <p className="logo_nav">StoreIt</p>

          <button onClick={() => {setNavSize(true)}} className="login_button">
            {!navSize? "Log in" : "Let's get started" }
          </button>
        </div>

        <div className="home_body">
          <div className="left_column"></div>
          <div className="right_column"></div>
        </div>

      </main>

    </div>
  );
}
