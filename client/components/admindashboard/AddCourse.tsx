import { useState } from "react";

export function AddCourse() {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const handleSubmit = () => {
    console.log({ title, desc });
  };

  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="text-lg font-bold mb-4">add course</h2>

      <input
        className="input mb-2 w-full"
        placeholder="course name"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        className="input mb-2 w-full"
        placeholder="puplish"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />

      <button onClick={handleSubmit} className="btn-primary w-full">
        upload
      </button>
    </div>
  );
}