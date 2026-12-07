import { Trash } from "lucide-react";
import { toast } from "sonner";

const mark_as_deleted = async (file_id, refreshCloud) => {
  if (!file_id) {
    toast.error("File id is required!");
    return;
  }

  try {
    const res = await fetch("/api/delete/mark_as_deleted", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file_id }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || "Delete failed");
    }

    toast.success(data?.message, {
      icon: <Trash className="h-4 w-4" />,
    });

    refreshCloud?.();
  } catch (err) {
    toast.error(err.message || "Delete failed");
  }
};

const delete_file = async (file_id, refreshCloud) => {
  if (!file_id) {
    toast.error("File id is required!");
    return;
  }

  try {
    const res = await fetch("/api/delete/permanent_delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file_id }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || "Delete failed");
    }

    toast.success(data?.message, {
      icon: <Trash className="h-4 w-4" />,
    });

    refreshCloud?.();
  } catch (err) {
    toast.error(err.message || "Delete failed");
  }
};

export { delete_file, mark_as_deleted };
