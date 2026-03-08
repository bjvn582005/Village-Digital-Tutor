import React, { useEffect, useState } from "react";
import { getSubjects, getResources } from "../api/api";

export default function Resources() {
    const [classNo, setClassNo] = useState(6);
    const [subjects, setSubjects] = useState([]);
    const [subject, setSubject] = useState("");
    const [resources, setResources] = useState([]);

    useEffect(() => {
        getSubjects(classNo)
            .then((d) => setSubjects(d.subjects || []))
            .catch(() => setSubjects([]));
    }, [classNo]);

    useEffect(() => {
        if (!subject) return;
        getResources(classNo, subject)
            .then((d) => setResources(d.resources || []))
            .catch(() => setResources([]));
    }, [classNo, subject]);

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Resources</h2>

            <div className="flex items-center gap-3 mb-4">
                <input type="number" min="1" max="12" value={classNo} onChange={(e) => setClassNo(Number(e.target.value))} className="p-2 border" />
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className="p-2 border">
                    <option value="">Select subject</option>
                    {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {resources.length === 0 && <div className="col-span-2 text-sm text-gray-500">No resources yet.</div>}
                {resources.map((r, i) => (
                    <div key={i} className="p-4 bg-white rounded shadow">
                        {r.type === "chapter" ? (
                            <>
                                <div className="font-semibold">{r.chapter}</div>
                                <p className="text-sm mt-2">
                                    <a href={r.notes_link} target="_blank" rel="noreferrer" className="text-blue-600">Notes</a>
                                    {" | "}
                                    <a href={r.video_link} target="_blank" rel="noreferrer" className="text-blue-600">Video</a>
                                </p>
                            </>
                        ) : (
                            <>
                                <div className="font-semibold">{r.title}</div>
                                <p className="mt-2"><a className="text-blue-600" href={r.file_url} target="_blank" rel="noreferrer">Open</a></p>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
