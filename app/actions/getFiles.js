// CONFIGURATION IMPORT
import { toast } from "sonner";

export const getFiles = async () => {

  try {

  } catch (error) {
    console.error("Upload error:", error);
    toast.dismiss();
    toast.error("Upload failed. Check your console logs.");
  }
};
