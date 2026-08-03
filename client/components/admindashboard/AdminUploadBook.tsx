import { useState } from "react";

export function AdminUploadBook() {
  const [file, setFile] = useState<File | null>(null);

  const handleUpload = () => {
    console.log(file);
  };

  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="text-lg font-bold mb-4">upload File !</h2>

      <input
        type="file"
        accept="application/pdf"
        className="mb-3"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button onClick={handleUpload} className="btn-primary w-full">
        add book
      </button>
    </div>
  );
}