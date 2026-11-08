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

  toast.loading("Uploading files...");

  // FIRST TRY TO UPLOAD THE FILE TO R2 AND ONLY AFTER IT HAS
  // BEEN UPLOADED CAN YOU ADD IT TO THE DATABASE

  try {
    const filesToUpload = Array.from(files).map((file) => {
      const id = v7();
      return {
        type: "file",
        user_id: null,
        object: file,
        file_id: id,
        parent_id: currentDirectory,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type,
        created_at: new Date(),
        marked_for_deletion: false,
        deleted_at: null,
      };
    });

    const r2Responses = await Promise.all(
      filesToUpload.map(async (file) => {
        const body = new Uint8Array(await file.object.arrayBuffer());

        return s3.send(
          new PutObjectCommand({
            Bucket: process.env.NEXT_PUBLIC_R2_BUCKET,
            Key: file.file_id,
            Body: body,
            ContentType: file.file_type,
          }),
        );
      }),
    );

    console.log(r2Responses);

    const allUploaded = r2Responses.every(
      (res) => res.$metadata.httpStatusCode === 200,
    );

    if (!allUploaded) {
      toast.dismiss();
      toast.error("Upload error! Some files were not uploaded");
      setShowFilePreview(false);
      return;
    }

    // R2 confirmed every file, so add filesToUpload to the database here
    // (strip the `object` field first, it's the raw File)

    toast.dismiss();
    toast.success("Uploaded successfully!");
    setFiles([]);
    setShowFilePreview(false);
  } catch (error) {
    console.error("Upload error:", error);
    toast.dismiss();
    toast.error("Upload failed. Check your console logs.");
  }
};
