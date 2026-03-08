import React from "react";

export default function Loader({ text = "Loading..." }) {
    return (
        <div className="flex items-center justify-center p-6">
            <div className="spinner mr-3" style={{ width: 24, height: 24, border: "3px solid #ddd", borderTopColor: "#3b82f6", borderRadius: "50%" }} />
            <div>{text}</div>
        </div>
    );
}
