import { toast } from "sonner";

const new_folder = async (
  newFolderName,
  currentDirectory,
  user,
  setDisplayFiles,
  setNewFolderOverlay,
  setNewFolderName,
) => {
  try {
    const res = await fetch("/api/upload/add_folder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        newFolderName,
        currentDirectory,
        user,
      }),
    });

    const data = await res.json().catch(() => ({}));

    // KEEP THE OVERLAY OPEN ON FAILURE SO THE USER CAN RETRY
    if (!res.ok) {
      toast.error(data.message || "Couldn't create folder. Please try again.");
      return null;
    }

    toast.success(data.message || "Folder created.");
    setNewFolderOverlay(false);

    setDisplayFiles((prev) => [...prev, data.response]);
    setNewFolderName("New Folder");
  } catch (error) {
    toast.error("Couldn't create folder. Please try again.");
    return null;
  }
};

export default new_folder;
