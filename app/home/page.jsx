"use client";

import "./home_page.css";
import { useRef, useState } from "react";
import { ClosedCaption, Folder, Upload, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { div, p } from "motion/react-client";

import { Toaster, toast } from "sonner";
import Image from "next/image";

export default function Home() {
  // OVERLAYS USESTATES
  const [dragEnter, setDragEnter] = useState(false);
  const [showFilePreview, setShowFilePreview] = useState(false);

  // DATA USESTATE
  const [files, setFiles] = useState([]);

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

    // console.log(newUploadedFiles);

    // OUKAY CHECK IF THE NEW FIELS ARRAY HAS FILES
    // THAT HAVE ALREADY BEEN UPLOADED

    const verifyFileLimit = Array.from(newUploadedFiles).reduce(
      (acc, file) => acc + file.size,
      0,
    );

    // if (verifyFileLimit > 2147483648) {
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

  const convertByte = (bytes) => {
    // RETURN B SIZE < 1024
    if (bytes < 1024) return bytes + " B";

    // RETURN KB SIZE = 1024
    if (bytes < 1048576) return (bytes / 1024).toFixed(2).toString() + " KB";

    // RETURN MB SIZE = 1,048,576
    if (bytes < 1073741824)
      return (bytes / 1048576).toFixed(2).toString() + " MB";

    // RETURN GB SIZE = 1,073,741,824
    return (bytes / 1073741824).toFixed(2).toString() + " MB";
  };

  const cancelFileUpload = () => {
    setFiles([]);

    setDragEnter(false);

    setShowFilePreview(false);
  };
  const uploadFiles = () => {
    toast.loading("Uploading files...");

    setTimeout(() => {
      toast.dismiss();
    }, 3000);
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="background_accent"></div>
      <div className="background_accent"></div>
      <Toaster richColors />

      <AnimatePresence>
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
      </AnimatePresence>

      <AnimatePresence>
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
                <AnimatePresence>
                  {dragEnter && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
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
                </AnimatePresence>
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
              <button onClick={() => uploadFiles()}>Upload files</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* <h2>FILES LIST TEST</h2>
              {files.map((file) => {
                return (
                  <div key={file.name}>
                    <p>{file.name}</p>
                    <p>{file.size}</p>
                    <p>{file.type}</p>
                  </div>
                );
              })} */}
      <div className="nav_bar">
        <p className="logo_nav">StoreIt</p>

        <button
          onClick={() => {
            setNavSize(true);
          }}
          className="login_button"
        >
          <div className="profile_icon"></div>
          {"Njabulo"}
        </button>
      </div>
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

        {/* <div>
          <h2>FILES LIST TEST</h2>
          {files.map((file) => {
            return (
              <div key={file.name}>
                <p>{file.name}</p>
                <p>{file.size}</p>
                <p>{file.type}</p>
              </div>
            );
          })}
        </div> */}
      </div>
    </div>
  );
}
