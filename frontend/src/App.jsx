import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import axiosInstance from './api/axiosConfig'
import { getToken, getUser } from './utils/storage'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Classes from './pages/Classes'
import Subjects from './pages/Subjects'
import Chapters from './pages/Chapters'
import MCQs from './pages/MCQs'
import Progress from './pages/Progress'
import './App.css'

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(!!getToken())
    const [user, setUser] = useState(getUser())
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Check if user is logged in
        const token = getToken()
        const storedUser = getUser()

        if (token && storedUser) {
            setIsLoggedIn(true)
            setUser(storedUser)
        }
        setLoading(false)
    }, [])

    const handleLogin = (userData, token) => {
        setIsLoggedIn(true)
        setUser(userData)
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
    }

    const handleLogout = () => {
        setIsLoggedIn(false)
        setUser(null)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
    }

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">Loading...</div>
    }

    return (
        <Router>
            <div className="min-h-screen bg-gray-50">
                <Navbar />

                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route
                        path="/login"
                        element={<Login onLogin={handleLogin} />}
                    />
                    <Route
                        path="/register"
                        element={<Register onLogin={handleLogin} />}
                    />

                    {/* Protected Routes */}
                    <Route
                        path="/classes"
                        element={isLoggedIn ? <Classes /> : <Navigate to="/login" />}
                    />
                    <Route
                        path="/subjects"
                        element={isLoggedIn ? <Subjects /> : <Navigate to="/login" />}
                    />
                    <Route
                        path="/chapters"
                        element={isLoggedIn ? <Chapters /> : <Navigate to="/login" />}
                    />
                    <Route
                        path="/mcqs"
                        element={isLoggedIn ? <MCQs /> : <Navigate to="/login" />}
                    />
                    <Route
                        path="/progress"
                        element={isLoggedIn ? <Progress /> : <Navigate to="/login" />}
                    />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </div>
        </Router>
    )
}

export default App