import React, { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calculator, FlaskConical, Globe2, BookText, Languages as LanguagesIcon, ArrowLeft } from 'lucide-react'
import { getSubjects } from '../api/api'
import Layout from '../components/Layout'

export default function Subjects() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const classLevel = searchParams.get('class')
    const [subjects, setSubjects] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (classLevel) {
            loadSubjects()
        }
    }, [classLevel])

    async function loadSubjects() {
        try {
            const data = await getSubjects(classLevel)
            setSubjects(data.subjects || [])
        } catch (error) {
            console.error('Failed to load subjects:', error)
        } finally {
            setLoading(false)
        }
    }

    const subjectConfig = {
        'Mathematics': {
            icon: '📐',
            lucideIcon: Calculator,
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20',
            borderColor: 'border-blue-200 dark:border-blue-800'
        },
        'Science': {
            icon: '🔬',
            lucideIcon: FlaskConical,
            color: 'from-purple-500 to-pink-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20',
            borderColor: 'border-purple-200 dark:border-purple-800'
        },
        'Social Science': {
            icon: '🌍',
            lucideIcon: Globe2,
            color: 'from-orange-500 to-red-500',
            bgColor: 'bg-orange-50 dark:bg-orange-900/20',
            borderColor: 'border-orange-200 dark:border-orange-800'
        },
        'English': {
            icon: '📚',
            lucideIcon: BookText,
            color: 'from-green-500 to-emerald-500',
            bgColor: 'bg-green-50 dark:bg-green-900/20',
            borderColor: 'border-green-200 dark:border-green-800'
        },
        'Hindi': {
            icon: '🕉️',
            lucideIcon: LanguagesIcon,
            color: 'from-yellow-500 to-amber-500',
            bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
            borderColor: 'border-yellow-200 dark:border-yellow-800'
        }
    }

    const getSubjectConfig = (subjectName) => {
        return subjectConfig[subjectName] || {
            icon: '📖',
            lucideIcon: BookText,
            color: 'from-gray-500 to-slate-500',
            bgColor: 'bg-gray-50 dark:bg-gray-900/20',
            borderColor: 'border-gray-200 dark:border-gray-800'
        }
    }

    const handleSubjectClick = (subject) => {
        navigate(`/chapters?class=${classLevel}&subject=${encodeURIComponent(subject)}`)
    }

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600 dark:text-gray-400">Loading subjects...</p>
                    </div>
                </div>
            </Layout>
        )
    }

    return (
        <Layout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <button
                        onClick={() => navigate('/classes')}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-6 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Back to Classes
                    </button>

                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                            {classLevel}
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                                Class {classLevel} Subjects
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400 mt-1">
                                Choose a subject to start learning
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Subjects Grid */}
                {subjects.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {subjects.map((subject, index) => {
                            const config = getSubjectConfig(subject)
                            const LucideIcon = config.lucideIcon

                            return (
                                <motion.button
                                    key={subject}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ y: -5, scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleSubjectClick(subject)}
                                    className={`group relative p-8 rounded-3xl ${config.bgColor} border-2 ${config.borderColor} hover:border-transparent transition-all duration-300 text-left overflow-hidden`}
                                >
                                    {/* Gradient overlay on hover */}
                                    <div className={`absolute inset-0 bg-gradient-to-r ${config.color} opacity-0 group-hover:opacity-10 transition-opacity`} />

                                    {/* Icon background blob */}
                                    <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${config.color} opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500`} />

                                    <div className="relative z-10">
                                        {/* Icon */}
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${config.color} flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                                                {config.icon}
                                            </div>
                                            <LucideIcon className={`w-8 h-8 text-gray-400 dark:text-gray-600 group-hover:text-gray-600 dark:group-hover:text-gray-400 transition-colors`} />
                                        </div>

                                        {/* Subject Name */}
                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:translate-x-1 transition-transform">
                                            {subject}
                                        </h3>

                                        {/* Description */}
                                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                                            Explore chapters, watch videos, and practice quizzes
                                        </p>

                                        {/* Arrow indicator */}
                                        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 group-hover:gap-3 transition-all">
                                            Start Learning
                                            <span className="group-hover:translate-x-1 transition-transform">→</span>
                                        </div>
                                    </div>
                                </motion.button>
                            )
                        })}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20"
                    >
                        <div className="text-6xl mb-4">📚</div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            No Subjects Found
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            No subjects available for Class {classLevel}
                        </p>
                        <button
                            onClick={() => navigate('/classes')}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium hover:from-indigo-700 hover:to-purple-700 transition-all"
                        >
                            Choose Another Class
                        </button>
                    </motion.div>
                )}
            </div>
        </Layout>
    )
}