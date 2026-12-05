import { useState, useEffect, useMemo, useCallback } from "react";
import "./SearchOverlay.css";
import { File, Folder, FolderArchive, X } from "lucide-react";
import { AnimatePresence, motion, scale } from "motion/react";
import { toast } from "sonner";
import { fileTypeIcon } from "@/lib/converter";
import { useApp } from "@/lib/context/AppContex";

export default function SearchOverlay({ settoggleOverlay }) {
  const { convertByte } = useApp();
  const [search_term, setsearch_term] = useState("");
  const [search_results, setsearch_results] = useState([]);
  const [has_searched, sethas_searched] = useState(false);

  const file_search = useCallback(async () => {
    const term = search_term.trim();
    try {
      const res = await fetch("/api/fetch_data/file_search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ search_term: term }),
      });

      if (!res.ok) throw new Error(res.error);

      const data = await res.json();

      setsearch_results(data.data);

      sethas_searched(true);
    } catch (error) {
      toast.error(error.message);
    }
  }, [search_term]);

  useEffect(() => {
    if (!search_term) return;

    const id = setTimeout(() => {
      console.log("Searching for: ", search_term);
      file_search();
    }, 2000);
    return () => clearTimeout(id);
  }, [search_term, file_search]);
  return (
    <AnimatePresence>
      <motion.div
        className="search_overlay"
        onClick={() => settoggleOverlay(false)}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
      >
        <input
          id="file_search"
          type="text"
          placeholder="Search for a file"
          value={search_term}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            setsearch_term(e.target.value);
            setsearch_results([]);
            sethas_searched(false);
          }}
        />
        <div className="search_area" onClick={(e) => e.stopPropagation()}>
          <div className="file_info_header">
            <p>File name</p>
            <p>Type</p>
            <p>Size</p>
            <div
              className="close_search_overlay"
              onClick={() => settoggleOverlay(false)}
            >
              <X strokeWidth={3} />
            </div>
          </div>

          <div className="found_file_display">
            {search_results.length > 0
              ? search_results.map((file) => (
                  <div key={file.file_id} className="found_file_item">
                    <p>{file.file_name}</p>
                    <p>{fileTypeIcon(file.file_type)}</p>
                    <p>
                      {file.type === "file"
                        ? convertByte(file.file_size)
                        : " ---- "}
                    </p>
                    <p>
                      {file.created_at
                        ? new Date(file.created_at).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                ))
              : has_searched &&
                search_term.trim() && (
                  <div>
                    <p>{`No results found for "${search_term}"`}</p>
                  </div>
                )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
