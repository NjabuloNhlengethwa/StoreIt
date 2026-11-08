"use client";

import "./home_page.css";
import { useEffect, useRef, useState } from "react";
import { Folder, Upload, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { div, p } from "motion/react-client";

import { Toaster, toast } from "sonner";

// COMPONENTS IMPORT
import Navbar from "../components/Navbar";
import StorageBar from "../components/StorageBar";

// CONTEXT IMPORT
import { useApp } from "../context/AppContex";

// ACTIONS IMPORTS
import { uploadFiles } from "../actions/upload";

export default function Home() {
  // DATA USESTATE
  const [files, setFiles] = useState([]);
  const { convertByte, user, router } = useApp();

  useEffect(() => {
    if (!user) {
      router.push("/");
    }
  });
  // OVERLAYS USESTATES
  const [dragEnter, setDragEnter] = useState(false);
  const [showFilePreview, setShowFilePreview] = useState(false);

  const dragCounter = useRef(0);

  const handleDragEnter = (e) => {
    e.preventDefault();
    dragCounter.current += 1;
    setDragEnter(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) {
      setDragEnter(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    dragCounter.current = 0;
    setDragEnter(false);
    // console.log(e.dataTransfer.files);

    var newUploadedFiles = Array.from(e.dataTransfer.files).map((file) => file);

    // DON'T FORGET THIS FOR PREVIEWING LATER
    // <img src={URL.createObjectURL(f.file)} />

    // OUKAY CHECK IF THE NEW FIELS ARRAY HAS FILES
    // THAT HAVE ALREADY BEEN UPLOADED

    const verifyFileLimit = Array.from(newUploadedFiles).reduce(
      (acc, file) => acc + file.size,
      0,
    );

    if (verifyFileLimit > 2147483648) {
      toast.error("Can't upload file above 2GB.");
      return;
    }

    const fileAlreadyLoaded = newUploadedFiles.filter((file) => {
      return files.some(
        (existingFile) =>
          file.name === existingFile.name && file.size === existingFile.size,
      );
    });

    console.log("fILES THAT ARE ALREADY ADDED : " + fileAlreadyLoaded);

    // REMOVE THE FILES FROM THE NEW FILE ARRAY
    // THEN STORE THOSE FILES TO SHOW IN THE TOAST ERROR

    const newFilteredFiles = newUploadedFiles.filter((file) => {
      if (fileAlreadyLoaded.includes(file)) {
        toast.error(`${file.name} was already added.`);
        return false;
      }
      return true;
    });

    console.log("NEW FILTERED FILED : " + newFilteredFiles);

    setFiles((prev) => [...prev, ...newFilteredFiles]);

    setShowFilePreview(true);
  };

  const handleButtonUpload = (e) => {
    console.log(e.target.files);

    setFiles((prev) => [...prev, ...e.target.files]);

    setShowFilePreview(true);
  };

  const removeFileFromList = (file_name) => {
    const newfiles = files.filter((file) => file.name !== file_name);

    setFiles(newfiles);
  };

  const cancelFileUpload = () => {
    setFiles([]);

    setDragEnter(false);

    setShowFilePreview(false);
  };

  return (
    <AnimatePresence>
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <Toaster richColors />

        {dragEnter && !showFilePreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="upload_overlay"
          >
            <div className="icon_wrapper">
              <Upload size={40} />
            </div>
            <p>Drop files to upload</p>
          </motion.div>
        )}
        {showFilePreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="upload_overlay_file_list"
          >
            <div className="icon_wrapper">
              <Folder size={30} /> <p>Upload files to - {"folder name"}</p>
            </div>
            <div className="file_container">
              <div className="file_info_display">
                {dragEnter && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.8,
                      x: "-50%",
                      y: "-50%",
                    }}
                    animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
                    exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="nested_upload_overlay"
                  >
                    <div className="icon_wrapper">
                      <Upload size={40} />
                    </div>
                    <p>Drop files to upload</p>
                  </motion.div>
                )}
                <h2>Drop or remove file here</h2>
                {files.map((file, index) => {
                  return (
                    <div key={index} className="file_item">
                      <p>{file.name}</p>
                      <p>{convertByte(file.size)}</p>
                      <div onClick={() => removeFileFromList(file.name)}>
                        <X size={30} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="file_preview"></div>
            </div>
            <div className="submit_cancel_button">
              <div>
                {Array.from(files).length +
                  " files - " +
                  convertByte(
                    Array.from(files).reduce((acc, file) => acc + file.size, 0),
                  )}
              </div>

              <button onClick={() => cancelFileUpload()}>Cancel</button>
              <button
                onClick={() =>
                  uploadFiles(
                    currentDirectory,
                    files,
                    setShowFilePreview,
                    setFiles,
                  )
                }
              >
                Upload files
              </button>
            </div>
          </motion.div>
        )}

        <div className="welcome_wrapper">
          {/* LEFT COLUMN */}
          <div className="left_column">
            <p className="welcome_msg">Welcome Back, Sir</p>
            <p>Your Cloud Awaits</p>
          </div>
          {/* RIGHT COLUMN */}
          <div className="right_column">
            <div className="upload_files">
              <div className="icon_wrapper">
                <Upload size={40} />
              </div>
              <p>Drop files to upload</p>
              <p>or choose them from your device</p>
              <input
                type="file"
                multiple
                className="upload_file_button"
                onChange={handleButtonUpload}
              />
            </div>
          </div>
        </div>

        <div className="home_page_body">
          <StorageBar />
        </div>
      </div>
    </AnimatePresence>
  );
}
