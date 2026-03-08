import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { getSubjects, getChapters } from "../api/api";

function useQuery() {
    return new URLSearchParams(useLocation().search);
}

export default function ClassView() {
    const q = useQuery();
    const classNo = parseInt(q.get("class") || "0");
    const [subjects, setSubjects] = useState([]);
    const [selected, setSelected] = useState("");
    const [chapters, setChapters] = useState([]);

    useEffect(() => {
        if (!classNo) return;
        getSubjects(classNo)
            .then((d) => setSubjects(d.subjects || []))
            .catch(() => setSubjects([]));
    }, [classNo]);

    useEffect(() => {
        if (!classNo || !selected) return;
        getChapters(classNo, selected)
            .then((d) => setChapters(d.chapters || []))
            .catch(() => setChapters([]));
    }, [classNo, selected]);

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Class {classNo}</h2>

            <div className="mb-4 flex items-center gap-3">
                <label className="font-semibold">Subject</label>
                <select value={selected} onChange={(e) => setSelected(e.target.value)} className="p-2 border">
                    <option value="">-- Choose --</option>
                    {subjects.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            </div>

            <div>
                <h3 className="text-xl font-semibold mb-2">Chapters</h3>
                <div className="grid grid-cols-2 gap-4">
                    {chapters.length === 0 && <div className="col-span-2 text-sm text-gray-500">No chapters available.</div>}
                    {chapters.map((ch) => (
                        <div key={ch.chapter} className="p-4 bg-white rounded shadow">
                            <div className="font-semibold">{ch.chapter}</div>
                            <p className="text-sm mt-2">
                                <a className="text-blue-600" href={ch.notes_link} target="_blank" rel="noreferrer">Notes</a>
                                {" | "}
                                <a className="text-blue-600" href={ch.video_link} target="_blank" rel="noreferrer">Video</a>
                            </p>
                            <div className="mt-3">
                                <Link to={`/quiz?class=${classNo}&subject=${encodeURIComponent(selected)}&chapter=${encodeURIComponent(ch.chapter)}`} className="px-3 py-1 bg-blue-600 text-white rounded">
                                    Start Quiz
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
