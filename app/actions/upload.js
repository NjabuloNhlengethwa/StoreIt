// CONFIGURATION IMPORT
import { s3, PutObjectCommand } from "../config/cloudflareR2Client";
import { toast } from "sonner";

import { v7 } from "uuid";

export const uploadFiles = async (
  currentDirectory,
  files,
  setShowFilePreview,
  setFiles,
) => {
  if (files.length === 0) {
    toast.error("No files selected.");
    return;
  }

  // toast.loading("Uploading files...");

  const formData = new FormData();

  formData.append("currentDirectory", currentDirectory);

  Array.from(files).forEach((file) => {
    formData.append("files", file);
  });

  // const toastId = toast.loading("Uploading files...");

  try {
    const res = await fetch("/api/upload", {
      method: "PUT",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || "Upload failed");
    }

    console.log(data)
    // toast.success("Files uploaded.", { id: toastId });
    setFiles([]);
    setShowFilePreview(false);
  } catch (error) {
    console.error(error);
    // toast.error(error.message || "Upload failed", { id: toastId });
  }
};
