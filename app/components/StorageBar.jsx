import "./StorageBar.css";

import { useStorage } from "../context/StorageContext";

export default function StorageBar() {
  const { maxCloudStorageSize, sizeOfFilesInDB, convertByte } = useStorage();
  return (
    <div className="used_storage">
      <p>
        {convertByte(sizeOfFilesInDB)}
        <span> used of {convertByte(maxCloudStorageSize)}</span>
      </p>
      <div className="storage_bar">
        <div
          style={{
            width: `${Math.min(100, (sizeOfFilesInDB / maxCloudStorageSize) * 100)}%`,
          }}
        ></div>
      </div>
    </div>
  );
}
