"use client";

import { Children, createContext, useContext, useState } from "react";

const StorageContext = createContext(null);

export function StorageProvider({ children }) {
  const [sizeOfFilesInDB, setSizeOfFilesInDB] = useState(10737418240);
  const maxCloudStorageSize = 1024 * 1024 * 1024 * 100;

  const convertByte = (bytes) => {
    // RETURN B SIZE < 1024
    if (bytes < 1024) return bytes + " B";

    // RETURN KB SIZE = 1024
    if (bytes < 1048576) return (bytes / 1024).toFixed(2).toString() + " KB";

    // RETURN MB SIZE = 1,048,576
    if (bytes < 1073741824)
      return (bytes / 1048576).toFixed(2).toString() + " MB";

    // RETURN GB SIZE = 1,073,741,824
    return (bytes / 1073741824).toFixed(2).toString() + " GB";
  };

  return (
    <StorageContext.Provider
      value={{
        sizeOfFilesInDB,
        setSizeOfFilesInDB,
        maxCloudStorageSize,
        convertByte,
      }}
    >
      {children}
    </StorageContext.Provider>
  );
}

export function useStorage() {
  const context = useContext(StorageContext);

  if (!context) {
    throw new Error("useStorage must be used inside a StorageProvider");
  }
  return context;
}
