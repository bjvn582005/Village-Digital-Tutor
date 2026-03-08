import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import axiosInstance from '../api/axiosConfig'
import Layout from '../components/Layout'
import useActivityTimer from '../hooks/useActivityTimer'

// Helper function to validate URLs
const isValidUrl = (url) => {
    if (!url || typeof url !== 'string') return false
    if (url.toLowerCase() === 'error' || url.toLowerCase() === 'null') return false
    try {
        const urlObj = new URL(url)
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
    } catch {
        return false
    }
}

export default function Chapters() {
    const [searchParams] = useSearchParams()
    const [chapters, setChapters] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const classNo = searchParams.get('class')
    const subject = searchParams.get('subject')
    const navigate = useNavigate()

    useEffect(() => {
        if (classNo && subject) fetchChapters()
    }, [classNo, subject])

    const fetchChapters = async () => {
        try {
            const response = await axiosInstance.get(`/chapters?class=${classNo}&subject=${encodeURIComponent(subject)}`)
            setChapters(response.data.chapters || [])
        } catch (err) {
            setError('Failed to fetch chapters')
            console.error('Error:', err)
        } finally {
            setLoading(false)
        }
    }

    useActivityTimer('chapters_read', { class_level: classNo, subject })

    if (loading) return (
        <Layout>
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-lg text-gray-600">Loading chapters...</p>
            </div>
        </Layout>
    )

    if (error) return (
        <Layout>
            <div className="text-center py-12">
                <div className="text-red-500 text-xl mb-2">⚠️</div>
                <div className="text-red-600 font-medium">{error}</div>
            </div>
        </Layout>
    )

    return (
        <Layout>
            <div className="flex flex-wrap items-center justify-between gap-6 mb-10">
                <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                        <span className="px-2 py-1 rounded bg-gray-100 font-medium">Class {classNo}</span>
                        <span>•</span>
                        <span className="font-medium text-indigo-600">{subject}</span>
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900">{subject} Chapters</h1>
                    <p className="text-gray-600 mt-2 max-w-2xl">
                        Master each chapter with our curated video lessons, comprehensive notes, and AI-powered practice quizzes.
                    </p>
                </div>
                <button
                    onClick={() => navigate(`/mcqs?class=${classNo}&subject=${encodeURIComponent(subject)}`)}
                    className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
                >
                    Start Practice Quiz
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {chapters.map((chapter, idx) => (
                    <div key={chapter.id || idx} className="glass p-6 rounded-2xl card-hover group">
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                {idx + 1}
                            </div>
                            <span className="px-3 py-1 rounded-full bg-green-50 text-green-600 text-xs font-bold tracking-wide uppercase">
                                Available
                            </span>
                        </div>

                        <h3 className="text-xl font-bold text-gray-900 mb-6 line-clamp-2 h-14">
                            {chapter.chapter}
                        </h3>

                        <div className="grid grid-cols-2 gap-3">
                            {isValidUrl(chapter.video_link) ? (
                                <a
                                    href={chapter.video_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100 transition-colors text-sm"
                                >
                                    <span>🎥</span> Watch
                                </a>
                            ) : (
                                <span className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-50 text-gray-400 font-medium text-sm cursor-not-allowed">
                                    <span>🎥</span> Soon
                                </span>
                            )}

                            {isValidUrl(chapter.notes_link) ? (
                                <a
                                    href={chapter.notes_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-600 font-semibold hover:bg-emerald-100 transition-colors text-sm"
                                >
                                    <span>📄</span> Notes
                                </a>
                            ) : (
                                <span className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-50 text-gray-400 font-medium text-sm cursor-not-allowed">
                                    <span>📄</span> Soon
                                </span>
                            )}
                        </div>

                        <button
                            onClick={() => navigate(`/mcqs?class=${classNo}&subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(chapter.chapter)}`)}
                            className="w-full mt-3 px-4 py-2.5 rounded-xl border border-indigo-100 text-indigo-600 font-semibold hover:bg-indigo-50 transition-colors text-sm flex items-center justify-center gap-2"
                        >
                            <span>⚡</span> Take Chapter Quiz
                        </button>
                    </div>
                ))}
            </div>
        </Layout>
    )
}