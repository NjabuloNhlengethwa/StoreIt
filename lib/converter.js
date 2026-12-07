import {
  AudioWaveform,
  File,
  FileArchive,
  Folder,
  ImageIcon,
  Video,
} from "lucide-react";

const fileTypeIcon = (file_type) => {
  const [type, subtype] = file_type.split("/");

  if (type === "image") {
    return <ImageIcon />;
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

const convertByte = (bytes) => {
  // RETURN B SIZE < 1024
  if (bytes < 1024) return bytes + " B";

  // RETURN KB SIZE = 1024
  if (bytes < 1048576) return (bytes / 1024).toFixed(2).toString() + " KB";

  // RETURN MB SIZE = 1,048,576
  if (bytes < 1073741824)
    return (bytes / 1048576).toFixed(2).toString() + " MB";

  // RETURN GB SIZE = 1,073,741,824
  return (bytes / 1073741824).toFixed(2).toString() + " GB";
};

const truncateFileName = (fileName, max = 30) => {
  const lastDot = fileName.lastIndexOf(".");
  const hasExt = lastDot > 0;
  const base = hasExt ? fileName.slice(0, lastDot) : fileName;
  const ext = hasExt ? fileName.slice(lastDot) : "";
  const truncated = base.slice(0, max) + (base.length > max ? "…" : "");
  return truncated + ext;
};


export { fileTypeIcon, convertByte, truncateFileName };
