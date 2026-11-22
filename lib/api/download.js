import { toast } from "sonner";

const download = async (file_id, file_name) => {
  if (!file_id) {
    toast.error("File id is required!");
    return;
  }

  try {
    const res = await fetch("/api/fetch_data/download_files", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file_id, file_name }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || data?.message || "Download failed");
    }

    const fileRes = await fetch(data.url);
    if (!fileRes.ok) throw new Error("Could not fetch the file");

    const blob = await fileRes.blob();
    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = data.filename || "download";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(blobUrl);
  } catch (err) {
    toast.error(err.message || "Download failed");
  }
};

export default download;