import React, { useState } from "react";
import { adminUpload } from "../api/api";

export default function AdminUpload() {
    const [title, setTitle] = useState("");
    const [grade, setGrade] = useState(6);
    const [type, setType] = useState("pdf");
    const [file, setFile] = useState(null);
    const [msg, setMsg] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setMsg("");
        const fd = new FormData();
        fd.append("title", title);
        fd.append("grade", grade);
        fd.append("type", type);
        if (file) fd.append("file", file);

        try {
            const res = await adminUpload(fd);
            setMsg("Uploaded: " + (res.upload?.title || "Done"));
            setTitle("");
            setFile(null);
        } catch (err) {
            setMsg("Error: " + (err.response?.data?.error || "Upload failed"));
        }
    }

    return (
        <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">Admin Upload</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
                <input className="w-full p-2 border" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                <input className="w-full p-2 border" type="number" min="1" max="12" value={grade} onChange={(e) => setGrade(Number(e.target.value))} />
                <select value={type} onChange={(e) => setType(e.target.value)} className="w-full p-2 border">
                    <option value="pdf">PDF</option>
                    <option value="video">Video</option>
                </select>
                <input className="w-full" type="file" onChange={(e) => setFile(e.target.files[0])} />
                <div>
                    <button className="px-4 py-2 bg-green-600 text-white rounded">Upload</button>
                </div>
            </form>
            {msg && <p className="mt-3">{msg}</p>}
        </div>
    );
}
