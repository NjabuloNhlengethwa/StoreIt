import { toast } from "sonner";

const mark_favourite = async (file_id, is_starred, refreshCloud) => {
  console.log(file_id, is_starred);

  if (!file_id || is_starred === undefined) {
    toast.error("File id and starred is required.");
    return;
  }

  try {
    const res = await fetch("/api/upload/toggle_starred", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ file_id, is_starred }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Couldn't mark as favourite.");
    }

    refreshCloud()
  } catch (error) {
    toast.error(error.message);
  }
};

export default mark_favourite;
