"use client";
// STYLE IMPORT
import "./cloud.css";
// COMPONENTS IMPORT
import { toast } from "sonner";
import StorageBar from "../components/StorageBar";
import { useApp } from "../context/AppContex";
import { useEffect, useRef, useState } from "react";
import {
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
  Image,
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
import new_folder from "../actions/new_folder";
import { uploadFiles } from "../actions/upload";
import delete_file from "../actions/delete_file";
import download from "../actions/download";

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

  const fileTypeIcon = (file_type) => {
    // console.log(file_type)
    const [type, subtype] = file_type.split("/");

    if (type === "image") {
      return <Image alt="" />;
    }
    if (type === "audio") {
      return <AudioWaveform />;
    }

    if (type === "video") {
      return <Video />;
    }

    if (type === "folder") {
      return <Folder />;
    }

    if (subtype.includes("x-zip") || subtype.includes("x-zip-compressed")) {
      return <FileArchive />;
    }

    return <File />;
  };
  const showFilePreview = (file_id) => {
    console.log("file id: ", file_id);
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
    // console.log(e.dataTransfer.files);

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

  const file_type_check = (file) => {
    if (file.type === "folder") {
      const NewBreadCrumb = {
        name: file.file_name,
        id: file.file_id,
      };

      setLocalStorageCurrentDirectory(NewBreadCrumb);
    } else showFilePreview(file.file_id);
  };

  return (
    <div>
      <div className="cloud_space">
        <div className="side_nav">
          <button
            className="bin_button"
            onClick={() => setCurrentDirectory([rootDirectory])}
          >
            <Cloud /> My Cloud
          </button>

          {currentDirectory[currentDirectory.length - 1].id !==
            binDirectory.id && (
            <button
              className="new_folder"
              onClick={() => setNewFolderOverlay(true)}
            >
              <Folder size={20} strokeWidth={2.5} />
              New Folder
            </button>
          )}
          {/* <button
            className="reset_directory"
            onClick={() => setCurrentDirectory([rootDirectory])}
          >
            Reset
          </button> */}

          <div className="starred_files">
            <p>
              <StarCheck />
              Lorem ipsum
            </p>
            <p>
              <StarCheck />
              Lorem ipsum
            </p>
            <p>
              <StarCheck />
              Lorem ipsum
            </p>
          </div>

          <button
            className="bin_button"
            onClick={() => setCurrentDirectory([binDirectory])}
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
                  <button onClick={() => setNewFolderOverlay(false)}>
                    Cancel
                  </button>
                  <button
                    onClick={async () =>
                      await new_folder(
                        newFolderName,
                        currentDirectory[currentDirectory.length - 1].id,
                        user,
                        setDisplayFiles,
                        setNewFolderOverlay,
                        setNewFolderName,
                      )
                    }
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
                      {file.file_name}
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
                      {showItemOptions === file.file_id && (
                        <div
                          className="item_options_pop_up"
                          onMouseLeave={() => setShowItemOptions("")}
                        >
                          <div
                            onClick={() =>
                              delete_file(file.file_id, refreshCloud)
                            }
                          >
                            <Trash /> <p>Delete</p>
                          </div>
                          {file.file_type !== "folder" && (
                            <div
                              onClick={() =>
                                download(file.file_id, file.file_name)
                              }
                            >
                              <Download /> <p>Download</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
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
        </div>
      </div>
    </div>
  );
}
