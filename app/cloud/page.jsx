"use client";
// STYLE IMPORT
import "./cloud.css";
// COMPONENTS IMPORT
import { Toaster, toast } from "sonner";
import StorageBar from "../components/StorageBar";
import { useApp } from "../context/AppContex";
import { useEffect } from "react";

export default function Home() {
  const { convertByte, user, router } = useApp();

  useEffect(() => {
    if (!user) {
      router.push("/");
    }
  });
  
  return (
    <div>
      <div className="cloud_space">
        <div className="side_nav">
          <button className="new_folder">New Folder</button>
        </div>
        <div className="display_area">
          <div className="crumbs_and_display_type">
            <div>Home folder</div>
            <div>Sort buttons </div>
          </div>

          <div className="folder_file_display">
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
            <div>askjbasck</div>
          </div>
        </div>
      </div>
    </div>
  );
}
