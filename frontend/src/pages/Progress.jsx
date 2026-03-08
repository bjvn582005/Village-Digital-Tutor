import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Clock, BookOpen, Target, TrendingUp, Award, Calendar, X, Sparkles } from 'lucide-react'
import { getActivitySummary } from '../api/api'
import Layout from '../components/Layout'

export default function Progress() {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [showSuggestions, setShowSuggestions] = useState(false)

    useEffect(() => {
        if (stats?.subject_progress?.some(s => s.percentage < 50 || (s.quiz_score !== null && s.quiz_score < 50) || s.incorrect_count > 3)) {
            setShowSuggestions(true)
        }
    }, [stats])

    useEffect(() => {
        loadProgress()
    }, [])

    async function loadProgress() {
        try {
            const data = await getActivitySummary()
            setStats(data)
        } catch (error) {
            console.error('Failed to load progress:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600 dark:text-gray-400">Loading your progress...</p>
                    </div>
                </div>
            </Layout>
        )
    }

    // Sample data for charts (you can replace with actual data from stats)
    const studyTimeData = [
        { day: 'Mon', hours: 2 },
        { day: 'Tue', hours: 3 },
        { day: 'Wed', hours: 1.5 },
        { day: 'Thu', hours: 4 },
        { day: 'Fri', hours: 2.5 },
        { day: 'Sat', hours: 5 },
        { day: 'Sun', hours: 3 }
    ]

    const quizPerformanceData = [
        { subject: 'Math', score: 85 },
        { subject: 'Science', score: 92 },
        { subject: 'English', score: 78 },
        { subject: 'Social', score: 88 }
    ]

    const subjectDistribution = [
        { name: 'Mathematics', value: 30, color: '#3b82f6' },
        { name: 'Science', value: 25, color: '#a855f7' },
        { name: 'English', value: 20, color: '#10b981' },
        { name: 'Social Science', value: 25, color: '#f59e0b' }
    ]

    const statCards = [
        {
            icon: Clock,
            label: 'Total Study Time',
            value: `${stats?.total_hours || 0} hrs`,
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
        {
            icon: BookOpen,
            label: 'Chapters Viewed',
            value: stats?.chapters_viewed || 0,
            color: 'from-purple-500 to-pink-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        },
        {
            icon: Target,
            label: 'Quiz Attempts',
            value: stats?.quiz_attempts || 0,
            color: 'from-orange-500 to-red-500',
            bgColor: 'bg-orange-50 dark:bg-orange-900/20'
        },
        {
            icon: Award,
            label: 'Correct Answers',
            value: stats?.quiz_correct || 0,
            color: 'from-green-500 to-emerald-500',
            bgColor: 'bg-green-50 dark:bg-green-900/20'
        }
    ]

    return (
        <Layout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Suggestions Alert */}
                <AnimatePresence>
                    {showSuggestions && (
                        <motion.div
                            initial={{ opacity: 0, y: -50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="mb-8 p-1 bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600 rounded-2xl shadow-xl overflow-hidden"
                        >
                            <div className="bg-white dark:bg-gray-900 rounded-[14px] p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                                        <Sparkles className="w-8 h-8 text-orange-600 dark:text-orange-400 animate-pulse" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                                            Personalized Suggestions Available!
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400">
                                            We've identified some core chapters that will help boost your knowledge and scores in {
                                                stats.subject_progress.filter(s => s.percentage < 50 || (s.quiz_score !== null && s.quiz_score < 50) || s.incorrect_count > 3).map(s => s.subject).join(', ')
                                            }.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => {
                                            const el = document.getElementById('priority-focus');
                                            el?.scrollIntoView({ behavior: 'smooth' });
                                            setShowSuggestions(false);
                                        }}
                                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95 whitespace-nowrap"
                                    >
                                        Read Suggestions
                                    </button>
                                    <button
                                        onClick={() => setShowSuggestions(false)}
                                        className="p-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                        Your Learning Progress
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400">
                        Track your study journey and achievements
                    </p>
                </motion.div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                    {statCards.map((card, index) => (
                        <motion.div
                            key={card.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`${card.bgColor} rounded-2xl p-6 border border-gray-200 dark:border-gray-700`}
                        >
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4`}>
                                <card.icon className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                                {card.value}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                {card.label}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Priority Focus Section - Less than 50% Progress, Low Quiz Score, or Many Mistakes */}
                {stats?.subject_progress?.some(s => s.percentage < 50 || (s.quiz_score !== null && s.quiz_score < 50) || s.incorrect_count > 3) && (
                    <motion.div
                        id="priority-focus"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-12 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-900/30 rounded-3xl p-8 scroll-mt-24"
                    >
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                                <TrendingUp className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Priority Focus</h2>
                                <p className="text-orange-700 dark:text-orange-400">Read these subjects to improve your knowledge and scores</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {stats.subject_progress
                                .filter(s => s.percentage < 50 || (s.quiz_score !== null && s.quiz_score < 50) || s.incorrect_count > 3)
                                .map((subject, index) => (
                                    <motion.div
                                        key={subject.subject}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700"
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                                    {subject.subject}
                                                </h3>
                                                {subject.quiz_score !== null && (
                                                    <div className={`text-xs font-medium ${subject.quiz_score < 50 ? 'text-red-500 font-bold' : 'text-orange-500'}`}>
                                                        Quiz Score: {subject.quiz_score}%
                                                    </div>
                                                )}
                                                {subject.incorrect_count > 3 && (
                                                    <div className="text-xs font-bold text-red-600 dark:text-red-400 mt-1 animate-pulse">
                                                        ⚠️ Read well on this topic
                                                    </div>
                                                )}
                                            </div>
                                            <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs font-bold px-2 py-1 rounded-lg">
                                                {subject.percentage}% Read
                                            </span>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${subject.percentage}%` }}
                                                    className="h-full bg-gradient-to-r from-orange-500 to-red-500"
                                                />
                                            </div>
                                            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                                                <span>{subject.viewed} / {subject.total} chapters</span>
                                                <span className="font-medium">
                                                    {subject.incorrect_count > 3
                                                        ? `${subject.incorrect_count} mistakes! Needs focus`
                                                        : (subject.quiz_score !== null && subject.quiz_score < 50
                                                            ? '⚠️ Low Score'
                                                            : `${50 - subject.percentage}% more to target`)}
                                                </span>
                                            </div>

                                            {/* Recommended Chapters */}
                                            {subject.recommended_chapters?.length > 0 && (
                                                <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                                                    <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                                                        Read these to improve
                                                    </div>
                                                    <ul className="space-y-2">
                                                        {subject.recommended_chapters.map((ch, i) => (
                                                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                                                                <BookOpen className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                                                                <span>{ch}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                        </div>
                    </motion.div>
                )}

                {/* Charts Grid */}
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                    {/* Study Time Chart */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                Weekly Study Time
                            </h3>
                        </div>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={studyTimeData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                                <XAxis dataKey="day" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1f2937',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: '#fff'
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="hours"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    dot={{ fill: '#6366f1', r: 5 }}
                                    activeDot={{ r: 7 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </motion.div>

                    {/* Quiz Performance Chart */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                <Target className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                Quiz Performance
                            </h3>
                        </div>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={quizPerformanceData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                                <XAxis dataKey="subject" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1f2937',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: '#fff'
                                    }}
                                />
                                <Bar dataKey="score" fill="#a855f7" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </motion.div>
                </div>

                {/* Subject Distribution */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                            Subject Distribution
                        </h3>
                    </div>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={subjectDistribution}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {subjectDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex flex-col gap-3">
                            {subjectDistribution.map((subject) => (
                                <div key={subject.name} className="flex items-center gap-3">
                                    <div
                                        className="w-4 h-4 rounded-full"
                                        style={{ backgroundColor: subject.color }}
                                    />
                                    <span className="text-gray-700 dark:text-gray-300">
                                        {subject.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Recent Activity */}
                {stats?.recent_events && stats.recent_events.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="mt-8 bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                Recent Activity
                            </h3>
                        </div>
                        <div className="space-y-3">
                            {stats.recent_events.slice(0, 5).map((event, index) => {
                                const subjectStats = stats?.subject_progress?.find(s => s.subject === event.subject);
                                const hasManyMistakes = subjectStats?.incorrect_count >= 3;

                                return (
                                    <div
                                        key={event.id || index}
                                        className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50"
                                    >
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                {event.event_type === 'quiz_attempt' ? '📝 Quiz Attempt' : '📖 Chapter View'}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                                {hasManyMistakes ? (
                                                    <span className="text-red-600 dark:text-red-400 font-bold animate-pulse">
                                                        ⚠️ Read well on this topic ({event.subject})
                                                    </span>
                                                ) : (
                                                    <>
                                                        {event.subject} {event.chapter && `- ${event.chapter}`}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        {event.correct !== null && (
                                            <div className={`px-3 py-1 rounded-full text-sm font-medium ${event.correct
                                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                }`}>
                                                {event.correct ? '✓ Correct' : '✗ Incorrect'}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </div>
        </Layout>
    )
}
