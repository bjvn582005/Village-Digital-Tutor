import React from "react";
import { Link } from "react-router-dom";

export default function Header() {
    return (
        <header className="bg-white shadow p-4">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="font-bold text-lg">Village Digital Tutor</Link>
                <nav className="space-x-4">
                    <Link to="/">Home</Link>
                    <Link to="/resources">Resources</Link>
                    <Link to="/quiz">Quiz</Link>
                    <Link to="/admin">Admin</Link>
                    <Link to="/auth">Login</Link>
                </nav>
            </div>
        </header>
    );
}
