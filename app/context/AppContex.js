"use client";

import { useRouter } from "next/navigation";
import {
  Children,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [sizeOfFilesInDB, setSizeOfFilesInDB] = useState(10737418240);
  const maxCloudStorageSize = 1024 * 1024 * 1024 * 100;
  const [currentDirectory, setCurrentDirectory] = useState("");
  const rootDirectory = "40a0aa0a-7435-45f6-a3c3-c56cc1e35fb9";

  // LOGIN STATE, KEPT IN MEMORY
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const router = useRouter();
  useEffect(() => {
    async function checkLogin() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }
    checkLogin();
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });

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
        maxCloudStorageSize,
        convertByte,
        rootDirectory,
        currentDirectory,
        setCurrentDirectory,
        user,
        setUser,
        authLoading,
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
