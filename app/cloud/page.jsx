"use client";
// STYLE IMPORT
import "./cloud.css";
// COMPONENTS IMPORT
import { toast } from "sonner";
import Image from "next/image";
import StorageBar from "@/components/StorageBar";
import { useApp } from "@/lib/context/AppContex";
import { useEffect, useRef, useState } from "react";
import {
  ArchiveRestore,
  AudioLines,
  AudioWaveform,
  Cloud,
  CloudBackup,
  Delete,
  Download,
  EllipsisVertical,
  File,
  FileArchive,
  Folder,
  Grid,
  Image as ImageIcon,
  Import,
  List,
  Star,
  StarCheck,
  Trash,
  Trash2Icon,
  Upload,
  UploadCloud,
  Video,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ACTIONS IMPORT
import new_folder from "@/lib/api/new_folder";
import { uploadFiles } from "@/lib/api/upload";
import delete_file from "@/lib/api/delete_file";
import download from "@/lib/api/download";
import get_preview_url from "@/lib/api/get_preview_url";
import mark_favourite from "@/lib/api/mark_favourite";
import { fileTypeIcon } from "@/lib/converter";

export default function Home() {
  const {
    convertByte,
    user,
    router,
    loading,
    rootDirectory,
    binDirectory,
    currentDirectory,
    setCurrentDirectory,
    setLocalStorageCurrentDirectory,
  } = useApp();

  const [displayFiles, setDisplayFiles] = useState([]);
  // TRUE ONCE THE FILE LIST HAS FINISHED LOADING
  const [filesLoaded, setFilesLoaded] = useState(false);

  const [newFolderName, setNewFolderName] = useState("New Folder");
  const [newFolderOverlay, setNewFolderOverlay] = useState(false);

  const [preview, setPreview] = useState(null); // { url, kind, id, name, size, date }

  const [dragEnter, setDragEnter] = useState(false);

  const dragCounter = useRef(0);

  const [showItemOptions, setShowItemOptions] = useState("");

  useEffect(() => {
    // WAIT FOR THE LOGIN CHECK, THEN REDIRECT IF THERE IS NO USER
    if (loading) return;

    if (!user) {
      router.push("/");
      return;
    }

    const get_file_info = async () => {
      setFilesLoaded(false);

      try {
        const getFiles = await fetch("/api/fetch_data/get_file_info", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentDirectory: currentDirectory[currentDirectory.length - 1].id,
          }),
        });

        // PARSE FIRST SO THE ERROR MESSAGE IS AVAILABLE BELOW
        const data = await getFiles.json().catch(() => ({}));

        if (!getFiles.ok) {
          toast.error(data.message || "Could not load files.");
          return;
        }

        setDisplayFiles(data.response ?? []);
        setFilesLoaded(true);
      } catch (error) {
        toast.error("Could not load files.");
      }
    };

    get_file_info();
  }, [loading, user, router, currentDirectory]);

  const refreshCloud = async () => {
    setFilesLoaded(false);

    try {
      const getFiles = await fetch("/api/fetch_data/get_file_info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentDirectory: currentDirectory[currentDirectory.length - 1].id,
        }),
      });

      // PARSE FIRST SO THE ERROR MESSAGE IS AVAILABLE BELOW
      const data = await getFiles.json().catch(() => ({}));

      if (!getFiles.ok) {
        toast.error(data.message || "Could not load files.");
        return;
      }

      setDisplayFiles(data.response ?? []);
      setFilesLoaded(true);
    } catch (error) {
      toast.error("Could not load files.");
    }
  };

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

    var newUploadedFiles = Array.from(e.dataTransfer.files).map((file) => file);

    const verifyFileLimit = Array.from(newUploadedFiles).reduce(
      (acc, file) => acc + file.size,
      0,
    );

    if (verifyFileLimit > 2147483648) {
      toast.error("Can't upload file above 2GB.");
      return;
    }

    uploadFiles(
      currentDirectory[currentDirectory.length - 1].id,
      newUploadedFiles,
      { setFiles: setDisplayFiles, refreshCloud },
    );
  };

  const PREVIEWABLE_KINDS = ["image", "audio", "video"];

  const file_type_check = (file) => {
    if (file.file_type === "folder") {
      setLocalStorageCurrentDirectory({
        name: file.file_name,
        id: file.file_id,
      });
      return;
    }

    const kind = file.file_type.split("/")[0];

    if (!PREVIEWABLE_KINDS.includes(kind)) {
      toast.info("Preview is only available for images, audio and video.");
      return;
    }

    get_preview_url(file.file_id, (url) =>
      setPreview({
        url,
        kind,
        id: file.file_id,
        name: file.file_name,
        size: file.file_size,
        date: file.created_at,
      }),
    );
  };

  const truncateFileName = (fileName, max = 30) => {
    const lastDot = fileName.lastIndexOf(".");
    const hasExt = lastDot > 0;
    const base = hasExt ? fileName.slice(0, lastDot) : fileName;
    const ext = hasExt ? fileName.slice(lastDot) : "";
    const truncated = base.slice(0, max) + (base.length > max ? "…" : "");
    return truncated + ext;
  };

  const [activeSideNavButton, setActiveSideNavButton] = useState("My Cloud");

  return (
    <div>
      <div className="cloud_space">
        <div
          className={`side_nav ${
            currentDirectory[currentDirectory.length - 1].id === binDirectory.id
              ? "side_nav_3rows"
              : "side_nav_4rows"
          } `}
        >
          <button
            className={`side_nav_button ${activeSideNavButton === "My Cloud" ? "active_side_nav" : ""}`}
            onClick={() => {
              setActiveSideNavButton("My Cloud");
              setCurrentDirectory([rootDirectory]);
            }}
          >
            <Cloud /> My Cloud
          </button>

          {currentDirectory[currentDirectory.length - 1].id !==
            binDirectory.id && (
            <div>
              <button
                className={`side_nav_button ${activeSideNavButton === "New Folder" ? "active_side_nav" : ""}`}
                onClick={() => {
                  setActiveSideNavButton("New Folder");
                  setNewFolderOverlay(true);
                }}
              >
                <Folder size={20} strokeWidth={2.5} />
                New Folder
              </button>
            </div>
          )}

          <div className="starred_files">
            <h3>
              <StarCheck />
              Favourites
            </h3>
            <p>
              <StarCheck />
              Lorem ipsum
            </p>
          </div>
          <button
            className={`bin_button side_nav_button ${activeSideNavButton === "Bin" ? "active_side_nav" : ""}`}
            onClick={() => {
              setActiveSideNavButton("Bin");
              setCurrentDirectory([binDirectory]);
            }}
          >
            <Trash2Icon /> Bin
          </button>

          {newFolderOverlay && (
            <motion.div
              initial={{ opacity: 0, x: "-50%", y: "-50%" }}
              animate={{ opacity: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="new_folder_overlay"
            >
              <div>
                <p>New folder name</p>
                <input
                  type="text"
                  name="folder_name"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                />

                <div>
                  <button
                    onClick={() => {
                      setActiveSideNavButton("My Cloud");
                      setNewFolderOverlay(false);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      await new_folder(
                        newFolderName,
                        currentDirectory[currentDirectory.length - 1].id,
                        user,
                        setDisplayFiles,
                        setNewFolderOverlay,
                        setNewFolderName,
                      );
                      setActiveSideNavButton("My Cloud");
                    }}
                  >
                    Create Folder
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="display_area">
          <div className="crumbs_and_display_type">
            <div>
              {Array.from(currentDirectory).map((element, i, arr) => (
                <span
                  key={element.id}
                  onClick={() => setLocalStorageCurrentDirectory(element)}
                  style={{ cursor: "pointer" }}
                  className="bread_crumb_navigation"
                >
                  {element.name}
                  {i < arr.length - 1 ? " > " : ""}
                </span>
              ))}
            </div>
            <div className="sort_buttons">
              <button>
                <List size={15} strokeWidth={3} />
                List
              </button>
              <button>
                <Grid ize={15} />
                Grid
              </button>
            </div>
          </div>

          <div
            className="folder_file_display"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <AnimatePresence initial={false}>
              {dragEnter && (
                <motion.div
                  className="file_info_display_cloud"
                  initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
                  animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
                  exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <UploadCloud />
                  <p>Drop files to upload</p>
                </motion.div>
              )}

              {!filesLoaded && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{
                    opacity: 0,
                    transition: {
                      duration: 0.25,
                      ease: "easeInOut",
                      delay: 0.001,
                    },
                  }}
                >
                  <h2 className="no_files">Loading files...</h2>
                </motion.div>
              )}

              {filesLoaded &&
                displayFiles.length === 0 &&
                currentDirectory[currentDirectory.length - 1].id !==
                  binDirectory.id && (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      transition: {
                        duration: 0.25,
                        ease: "easeInOut",
                        delay: 1,
                      },
                    }}
                    exit={{ opacity: 0 }}
                  >
                    <h2 className="no_files">This folder is empty.</h2>
                  </motion.div>
                )}

              {filesLoaded &&
                displayFiles.length === 0 &&
                currentDirectory[currentDirectory.length - 1].id ===
                  binDirectory.id && (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      transition: {
                        duration: 0.25,
                        ease: "easeInOut",
                        delay: 1,
                      },
                    }}
                    exit={{ opacity: 0 }}
                  >
                    <h2 className="no_files">Nothing in the bin.</h2>
                  </motion.div>
                )}

              {filesLoaded &&
                displayFiles.map((file, index) => (
                  <motion.div
                    className="file_display_item"
                    key={file.file_id}
                    onDoubleClick={() => {
                      file_type_check(file);
                    }}
                    initial={{ opacity: 0, x: -40, scale: 0.9 }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      scale: 1,
                      transition: {
                        duration: 0.3,
                        ease: "easeInOut",
                        delay: Math.min(index, 10) * 0.06,
                      },
                    }}
                    exit={{
                      opacity: 0,
                      x: 0,
                      scale: 0,
                      transition: {
                        duration: 0.25,
                        ease: "easeInOut",
                        delay: Math.min(index, 10) * 0.01,
                      },
                    }}
                  >
                    <div>
                      {fileTypeIcon(file.file_type)}
                      {truncateFileName(file.file_name)}
                    </div>
                    <div>
                      {file.file_type === "folder" || file.file_size == null
                        ? "—"
                        : convertByte(file.file_size)}
                    </div>
                    <div>{new Date(file.created_at).toLocaleDateString()}</div>
                    <div
                      className="item_options"
                      onClick={() => {
                        setShowItemOptions(file.file_id);
                      }}
                    >
                      <EllipsisVertical size={20} />
                      <AnimatePresence>
                        {showItemOptions === file.file_id && (
                          <motion.div
                            key={file.file_id}
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            transition={{ duration: 0.2 }}
                            className="item_options_pop_up"
                            onMouseLeave={() => setShowItemOptions("")}
                          >
                            {currentDirectory[currentDirectory.length - 1]
                              .id !== binDirectory.id && (
                              <>
                                <div
                                  onClick={() =>
                                    delete_file(file.file_id, refreshCloud)
                                  }
                                >
                                  <Trash /> <p>Delete</p>
                                </div>
                                {file.file_type !== "folder" &&
                                  currentDirectory[currentDirectory.length - 1]
                                    .id !== binDirectory.id && (
                                    <div
                                      onClick={() =>
                                        download(file.file_id, file.file_name)
                                      }
                                    >
                                      <Download /> <p>Download</p>
                                    </div>
                                  )}
                              </>
                            )}

                            {file.file_type !== "folder" &&
                              currentDirectory[currentDirectory.length - 1]
                                .id === binDirectory.id && (
                                <>
                                  <div
                                    onClick={() =>
                                      console.log(file.file_id, refreshCloud)
                                    }
                                  >
                                    <Trash /> <p>Delete</p>
                                  </div>
                                  <div
                                    onClick={() =>
                                      console.log(file.file_id, file.file_name)
                                    }
                                  >
                                    <ArchiveRestore /> <p>Restore</p>
                                  </div>
                                </>
                              )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div
                      className="item_options"
                      onClick={() =>
                        mark_favourite(
                          file.file_id,
                          file.is_starred,
                          refreshCloud,
                        )
                      }
                    >
                      {file.is_starred ? (
                        <StarCheck size={20} />
                      ) : (
                        <Star size={20} />
                      )}
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {preview && (
              <motion.div
                key="preview"
                className="preview_backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setPreview(null)}
              >
                <motion.div
                  className="preview_panel"
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="preview_header">
                    <div className="preview_badge">
                      {(preview.name.split(".").pop() || "FILE")
                        .toUpperCase()
                        .slice(0, 4)}
                    </div>
                    <div className="preview_title">
                      <h3>{preview.name}</h3>
                      <p>
                        {preview.size != null ? convertByte(preview.size) : "—"}{" "}
                        •{" "}
                        {new Date(preview.date).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <button
                      className="preview_close"
                      onClick={() => setPreview(null)}
                    >
                      <X size={22} />
                    </button>
                  </div>

                  <div className="preview_body">
                    {preview.kind === "image" && (
                      <Image
                        src={preview.url}
                        alt={preview.name}
                        width={900}
                        height={500}
                        unoptimized
                      />
                    )}
                    {preview.kind === "audio" && (
                      <audio
                        key={preview.url}
                        src={preview.url}
                        controls
                        // autoPlay
                      />
                    )}
                    {preview.kind === "video" && (
                      <video
                        key={preview.url}
                        src={preview.url}
                        controls
                        // autoPlay
                      />
                    )}
                  </div>

                  <div className="preview_footer">
                    <button
                      className="preview_delete"
                      onClick={() => {
                        console.log(preview.id, refreshCloud);
                        setPreview(null);
                      }}
                    >
                      Delete
                    </button>
                    {currentDirectory[currentDirectory.length - 1].id !==
                      binDirectory.id && (
                      <button
                        className="preview_download"
                        onClick={() => download(preview.id, preview.name)}
                      >
                        Download
                      </button>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
