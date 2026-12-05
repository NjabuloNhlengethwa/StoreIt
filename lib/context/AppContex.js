"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const AppContext = createContext(null);

const rootDirectory = {
  id: "40a0aa0a-7435-45f6-a3c3-c56cc1e35fb9",
  name: "My Cloud",
};

const binDirectory = {
  id: "4f9c8803-3958-428e-bdfa-c00a838d8424",
  name: "Bin",
};

export function AppProvider({ children }) {
  const [sizeOfFilesInDB, setSizeOfFilesInDB] = useState(0);
  const [currentDirectory, setCurrentDirectory] = useState([rootDirectory]);

  // LOGIN STATE, KEPT IN MEMORY
  const [user, setUser] = useState(null);
  // TRUE UNTIL THE FIRST /api/auth/me CHECK HAS FINISHED
  const [loading, setLoading] = useState(true);

  const maxCloudStorageSize = user?.profile?.max_storage ?? 0;

  const router = useRouter();

  const setLocalStorageCurrentDirectory = (breadcrumb) => {
    // FIRST CHECK IF THE FOLDER EXISTS IN THE BREADCRUMBS
    // IF IT DOES, REMOVE EVERYTHING FROM THE IT'S INDEX GOING FORWARD

    setCurrentDirectory((prev) => {
      const list = Array.isArray(prev) ? prev : [rootDirectory];
      const index = list.findIndex((dir) => dir.id === breadcrumb.id);

      const next =
        index === -1 ? [...list, breadcrumb] : list.slice(0, index + 1); // navigate back

      localStorage.setItem("currentDirectory", JSON.stringify(next));
      return next;
    });
  };

  // THE SERVER READS THE USER FROM THE AUTH COOKIE, SO NO USER ID IS SENT.
  // EXPECTS A RESPONSE LIKE { used: <bytes> }
  async function getStorageUsed() {
    try {
      const res = await fetch("/api/fetch_data/get_storage_used", {
        method: "GET",
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Couldn't fetch storage used.");
      }

      setSizeOfFilesInDB(data.used ?? 0);
    } catch (error) {
      toast.error(error.message || "Couldn't fetch storage used.");
    }
  }

  useEffect(() => {
    async function checkLogin() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user ?? null);

          if (data.user) getStorageUsed();
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        try {
          const saved = localStorage.getItem("currentDirectory");
          if (saved) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed) && parsed.length > 0) {
              setCurrentDirectory(parsed);
            } else {
              setCurrentDirectory([rootDirectory]);
              localStorage.removeItem("currentDirectory");
            }
          } else {
            setCurrentDirectory([rootDirectory]);
          }
        } catch {

          setCurrentDirectory([rootDirectory]);
          localStorage.removeItem("currentDirectory");
        }
        setLoading(false);
      }
    }

    checkLogin();
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });

    localStorage.removeItem("currentDirectory");
    setCurrentDirectory([rootDirectory]);
    setSizeOfFilesInDB(0);
    setUser(null);

    router.push("/");
  }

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
    <AppContext.Provider
      value={{
        sizeOfFilesInDB,
        setSizeOfFilesInDB,
        getStorageUsed,
        maxCloudStorageSize,
        convertByte,
        rootDirectory,
        binDirectory,
        currentDirectory,
        setCurrentDirectory,
        setLocalStorageCurrentDirectory,
        user,
        setUser,
        loading,
        logout,
        router,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used inside a AppProvider");
  }
  return context;
}
