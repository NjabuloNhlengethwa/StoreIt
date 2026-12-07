import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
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

import { useApp } from "@/lib/context/AppContex";
import { fileTypeIcon, truncateFileName } from "@/lib/converter";
import { delete_file, mark_as_deleted } from "@/lib/api/delete_file";
import mark_favourite from "@/lib/api/mark_favourite";
import download from "@/lib/api/download";

export default function ListItem({
  file,
  index,
  refreshCloud,
  file_type_check,
}) {
  const { convertByte, binDirectory, currentDirectory } = useApp();
  const [showItemOptions, setShowItemOptions] = useState("");

  return (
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
      <div>
        {currentDirectory[currentDirectory.length - 1].id !==
        binDirectory.id ? (
          <p>{new Date(file.created_at).toISOString().split("T")[0]}</p>
        ) : (
          <p>{new Date(file?.deleted_at).toISOString().split("T")[0]}</p>
        )}
      </div>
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
              {currentDirectory[currentDirectory.length - 1].id !==
                binDirectory.id && (
                <>
                  <div
                    onClick={() => mark_as_deleted(file.file_id, refreshCloud)}
                  >
                    <Trash /> <p>Delete</p>
                  </div>
                  {file.file_type !== "folder" &&
                    currentDirectory[currentDirectory.length - 1].id !==
                      binDirectory.id && (
                      <div
                        onClick={() => download(file.file_id, file.file_name)}
                      >
                        <Download /> <p>Download</p>
                      </div>
                    )}
                </>
              )}

              {file.file_type !== "folder" &&
                currentDirectory[currentDirectory.length - 1].id ===
                  binDirectory.id && (
                  <>
                    <div
                      onClick={() => delete_file(file.file_id, refreshCloud)}
                    >
                      <Trash /> <p>Delete</p>
                    </div>
                    <div
                      onClick={() => console.log(file.file_id, file.file_name)}
                    >
                      <ArchiveRestore /> <p>Restore</p>
                    </div>
                  </>
                )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {currentDirectory[currentDirectory.length - 1].id !== binDirectory.id && (
        <div
          className="item_options"
          onClick={() =>
            mark_favourite(file.file_id, file.is_starred, refreshCloud)
          }
        >
          {file.is_starred ? <StarCheck size={20} /> : <Star size={20} />}
        </div>
      )}
    </motion.div>
  );
}
