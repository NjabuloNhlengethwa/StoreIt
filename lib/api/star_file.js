import { toast } from "sonner";

const start_file = async (file_id, is_starred) => {
  if (!file_id) {
    toast.error("File id is required.");
    return;
  }

  try {
    const res = await fetch("/api/upload/toggle_starred", {});
  } catch (error) {}
};
