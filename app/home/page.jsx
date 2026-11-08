"use client";

import "./home_page.css";
import { useEffect, useRef, useState } from "react";
import { Folder, FolderArchive, Upload, X } from "lucide-react";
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
import Image from "next/image";

export default function Home() {
  // DATA USESTATE
  const [files, setFiles] = useState([]);
  const { convertByte, user, router, rootDirectory } = useApp();
  const [previewUrl, setPreviewUrl] = useState(null);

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

    if (files.length === 0) {
      previewFile(newFilteredFiles[0]);
    }
  };

  const handleButtonUpload = (e) => {
    console.log(e.target.files);

    setFiles((prev) => [...prev, ...e.target.files]);

    setShowFilePreview(true);
  };

  const removeFileFromList = (f) => {
    setFiles((prev) =>
      prev.filter((file) => !(file.name === f.name && file.size === f.size)),
    );

    if (previewUrl?.file_name === f.name) {
      setPreviewUrl(null);
    }
  };

  const cancelFileUpload = () => {
    setFiles([]);

    setDragEnter(false);

    setShowFilePreview(false);
  };

  const previewFile = async (file) => {
    const url = URL.createObjectURL(file);

    console.log("File URL: ", url);

    setPreviewUrl({
      URL: url,
      file_name: file.name,
      type: file.type,
    });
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
            <div>
              <Folder size={30} />
              <span>Upload files to - {"folder name"}</span>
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
                    <div
                      key={index}
                      className={`file_item ${previewUrl?.file_name === file.name ? "selected_file_item" : ""}`}
                      onClick={() => previewFile(file)}
                    >
                      <p>{file.name}</p>
                      <p>{file.type.split("/")[1]}</p>
                      <p>{convertByte(file.size)}</p>
                      <div onClick={() => removeFileFromList(file)}>
                        <X size={30} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="file_preview_containter">
                <div className="file_preview">
                  {!previewUrl && <p>Select file to preview</p>}

                  {previewUrl?.type.startsWith("image/") && (
                    <Image
                      src={previewUrl.URL}
                      alt={previewUrl.file_name}
                      fill={true}
                      style={{ objectFit: "contain" }}
                    />
                  )}

                  {previewUrl?.type.startsWith("video/") && (
                    <video
                      src={previewUrl.URL}
                      controls
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  )}

                  {previewUrl?.type.startsWith("audio/") && (
                    <audio
                      src={previewUrl.URL}
                      controls
                      style={{ width: "100%" }}
                    />
                  )}

                  {previewUrl &&
                    !["image/", "video/", "audio/"].some((t) =>
                      previewUrl.type.startsWith(t),
                    ) && <p>No preview available for this file type</p>}
                </div>
              </div>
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
                    rootDirectory,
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
