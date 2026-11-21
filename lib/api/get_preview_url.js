import { toast } from "sonner";

const get_preview_url = async (file_id, setpreviewUrl) => {
  if (!file_id) {
    toast.error("File id is required.");
    return;
  }

  try {
    const res = await fetch("/api/fetch_data/get_preview_url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file_id }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to get preview URL");
    }

    const data = await res.json();

    console.log(data);
    setpreviewUrl(data.url);
  } catch (error) {
    toast.error(error.message);
  }
};

export default get_preview_url;
