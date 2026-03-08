import React, { useEffect, useState } from "react";
import { getClasses } from "../api/api";
import { Link } from "react-router-dom";

export default function Dashboard() {
    const [classes, setClasses] = useState([]);

    useEffect(() => {
        getClasses()
            .then((d) => setClasses(d.classes || []))
            .catch((e) => {
                console.error("Failed to load classes", e);
            });
    }, []);

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Select Class</h2>
            <div className="grid grid-cols-5 gap-3">
                {classes.length === 0 && <div className="col-span-5 text-sm text-gray-500">No classes found.</div>}
                {classes.map((c) => (
                    <Link
                        key={c}
                        to={`/class?class=${c}`}
                        className="p-4 bg-white rounded shadow text-center hover:shadow-md"
                    >
                        <div className="text-lg font-semibold">Class {c}</div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
