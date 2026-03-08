import React, { useState } from "react";
import { login, register } from "../api/api";

export default function Auth() {
    const [mode, setMode] = useState("login"); // 'login' or 'register'
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [grade, setGrade] = useState(6);
    const [msg, setMsg] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setMsg("");
        try {
            if (mode === "login") {
                const res = await login(email, password);
                localStorage.setItem("token", res.token);
                localStorage.setItem("user", JSON.stringify(res.user));
                setMsg(`Welcome ${res.user.name}`);
            } else {
                const res = await register(name, email, password, grade);
                localStorage.setItem("token", res.token);
                localStorage.setItem("user", JSON.stringify(res.user));
                setMsg(`Registered ${res.user.name}`);
            }
        } catch (err) {
            setMsg(err.response?.data?.error || "Error");
        }
    }

    return (
        <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">{mode === "login" ? "Login" : "Register"}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
                {mode === "register" && (
                    <input
                        placeholder="Full name"
                        className="w-full p-2 border"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                )}
                <input
                    placeholder="Email"
                    type="email"
                    className="w-full p-2 border"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    placeholder="Password"
                    type="password"
                    className="w-full p-2 border"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                {mode === "register" && (
                    <input
                        placeholder="Grade (1-12)"
                        type="number"
                        min="1"
                        max="12"
                        className="w-full p-2 border"
                        value={grade}
                        onChange={(e) => setGrade(Number(e.target.value))}
                    />
                )}
                <div className="flex items-center gap-2">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded">
                        {mode === "login" ? "Login" : "Register"}
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode(mode === "login" ? "register" : "login")}
                        className="px-3 py-1 border rounded"
                    >
                        Switch
                    </button>
                </div>
            </form>
            {msg && <p className="mt-3 text-sm">{msg}</p>}
        </div>
    );
}
