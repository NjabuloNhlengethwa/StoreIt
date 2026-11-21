"use client";

import "./login_page.css";
import { useEffect, useState } from "react";
import { Upload, Folder, Monitor, Eye, EyeClosed } from "lucide-react";
import { toast, Toaster } from "sonner";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context/AppContex";

export default function Login() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { user, setUser, loading } = useApp();

  useEffect(() => {
    if (!loading && user) {
      router.push("/home");
    }
  }, [loading, user, router]);

  async function loginUser(e) {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const msg = await res.json().catch(() => ({}));
        toast.error(msg.message || "Something went wrong. Please try again.");
        return;
      }

      const data = await res.json();

      console.log(data);
      setUser(data.user);
      router.push("/home");
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
  }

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
      <main>
        <div className="home_body">
          <div className="left_column">
            <span>Your files.</span>
            <span>Your cloud.</span>
            <p>Private storage, built by me, for me.</p>
          </div>
          <div className="right_column">
            <form className="login_container" onSubmit={loginUser}>
              <h3>Log in</h3>
              <p className="login_subtitle">Pick up where you left off.</p>

              <div className="input_group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="handsome@example.com"
                  autoComplete="current-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="input_group">
                <label>Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={password}
                  required
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div
                  type="button"
                  className="password_toggle_btn"
                  required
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
            </form>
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
