import { useState } from "react";
import "./SearchOverlay.css";
import { X } from "lucide-react";
import { AnimatePresence, motion, scale } from "motion/react";

export default function SearchOverlay({ settoggleOverlay }) {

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
          type="text"
          placeholder="Search for a file"
          onClick={(e) => e.stopPropagation()}
        />
        <div className="search_area" onClick={(e) => e.stopPropagation()}>
          <div
            className="close_search_overlay"
            onClick={() => settoggleOverlay(false)}
          >
            <X strokeWidth={3} />
          </div>
          <h2>Search Overlay</h2>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
