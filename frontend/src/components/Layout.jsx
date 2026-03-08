import React from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import Chatbot from './Chatbot'

export default function Layout({ children }) {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50/50">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-8 mt-20">
                {children}
            </main>
            <Footer />
            <Chatbot />
        </div>
    )
}