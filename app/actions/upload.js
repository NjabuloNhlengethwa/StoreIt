// CONFIGURATION IMPORT
import { s3, PutObjectCommand } from "../config/cloudflareR2Client";
import { toast } from "sonner";

import { v7 } from "uuid";

export const uploadFiles = async (
  currentDirectory,
  files,
  setShowFilePreview,
  setFiles,
  user,
) => {
  if (files.length === 0) {
    toast.error("No files selected.");
    return;
  }

  // toast.loading("Uploading files...");

  // const toastId = toast.loading("Uploading files...");

  const files_info = Array.from(files).map((file) => {
    const uuid = v7();

    return {
      type: file.type,
      name: file.name,
      size: file.size,
      uuid: uuid,
    };
  });

  // 1. REQUEST PRESIGNED URLS FROM THE BACKEND FIRST

  // 2. THEN WE TAKE THAT ARRAY AND VERIFY IF THEY URL
  // WAS GENERATED OR NOT, STORE THOSE INDICES IN AN ARRAY

  // 3. UPLOAD THE ONES THAT HAVE URLS, THEN VERIFY IF
  // THEY WERE ULOADED, THINK R2 RETURNS A STATUS CODE,
  // IF IT'S NOT 200, THAT MEANS THE UPLOAD FAILED

  // 4. THEN ADD THEM TO A NEW INDEX ARRAY OF THE ONE
  // THAT WERE SUCCESSFUL, USE THOSE INDICES TO UPLOAD
  // THE FILES INFO TO THE DATABASE

  try {
    // 1.

    const res = await fetch("/api/upload/getpresignedurls", {
      method: "PUT",
      headers: { ContentType: "application/json" },
      body: JSON.stringify({ files_info }),
    });

    const preSignedUrls = await res.json();
    // console.log("URLS: ", preSignedUrls);

    // 2.
    const UrlsCheckArray = Array.from(preSignedUrls.URLS).flatMap(
      (url, index) => (url.status === "fulfilled" ? [index] : []),
    );

    // console.log("Successful indices: ", UrlsCheckArray);

    // 3.
    const r2UploadResponse = await Promise.allSettled(
      UrlsCheckArray.map(async (i) => {
        // console.log("Successful url : ", preSignedUrls.URLS[i].value);
        const url = preSignedUrls.URLS[i].value;

        return await fetch(url, {
          method: "PUT",
          body: files[i],
        });
      }),
    );

    // console.log("R2 upload responses : ", r2UploadResponse);

    r2UploadResponse;

    const successfulUploadsArray = r2UploadResponse.flatMap(
      (r2Upload, index) => {
        return r2Upload.value.status === 200 ? [index] : [];
      },
    );

    // console.log("Successful R2 uploads : ", successfulUploadsArray);
    // 4.

    const dbResponse = await fetch("/api/upload/uploadtodb", {
      method: "PUT",
      headers: { ContentType: "application/json" },
      body: JSON.stringify({
        files_info,
        successfulUploadsArray,
        currentDirectory,
        user
      }),
    });

    const dataDB = await dbResponse.json();
    console.log(dataDB);

    if (!res.ok) {
      throw new Error(data?.error || "Upload failed");
    }

    // toast.success("Files uploaded.", { id: toastId });
    setFiles([]);
    setShowFilePreview(false);
  } catch (error) {
    console.error(error);
    // toast.error(error.message || "Upload failed", { id: toastId });
  }
};
