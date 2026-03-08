import React from 'react'
import { Link } from 'react-router-dom'
import GoogleTranslate from '../components/GoogleTranslate'
import { motion } from 'framer-motion'
import { BookOpen, Target, TrendingUp, Sparkles, ArrowRight } from 'lucide-react'
import Layout from '../components/Layout'

export default function Home() {
    const features = [
        {
            icon: BookOpen,
            title: 'Complete NCERT Coverage',
            description: 'All chapters from Class 1 to 10',
            color: 'from-sky-500 to-blue-500',
            bgColor: 'bg-sky-50 dark:bg-sky-900/20'
        },
        {
            icon: Target,
            title: 'Smart Practice Quizzes',
            description: 'AI-generated adaptive questions',
            color: 'from-emerald-500 to-green-500',
            bgColor: 'bg-emerald-50 dark:bg-emerald-900/20'
        },
        {
            icon: TrendingUp,
            title: 'Track Your Progress',
            description: 'Visual analytics and insights',
            color: 'from-amber-500 to-orange-500',
            bgColor: 'bg-amber-50 dark:bg-amber-900/20'
        },
        {
            icon: Sparkles,
            title: 'AI Study Assistant',
            description: 'Get instant help with doubts',
            color: 'from-indigo-500 to-violet-500',
            bgColor: 'bg-indigo-50 dark:bg-indigo-900/20'
        }
    ]

    const stats = [
        { value: '689', label: 'Chapters' },
        { value: '3,445', label: 'Quiz Questions' },
        { value: '10', label: 'Classes' },
        { value: '100%', label: 'Free' }
    ]

    return (
        <Layout>
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Background Gradient - Light Sky Blue & Cream Theme */}
                <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-blue-50 to-emerald-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 -z-10" />

                {/* Animated Circles - Softer Colors */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-sky-200 dark:bg-sky-900/30 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-70 animate-blob" />
                <div className="absolute top-40 right-10 w-72 h-72 bg-emerald-200 dark:bg-emerald-900/30 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-70 animate-blob animation-delay-2000" />
                <div className="absolute -bottom-8 left-20 w-72 h-72 bg-amber-100 dark:bg-amber-900/30 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-70 animate-blob animation-delay-4000" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-center"
                    >
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-white/10 border border-sky-100 dark:border-white/10 text-sky-700 dark:text-sky-300 text-sm font-medium mb-8 backdrop-blur-sm shadow-sm"
                        >
                            <Sparkles className="w-4 h-4 text-sky-500" />
                            Your Complete NCERT Learning Platform
                        </motion.div>

                        {/* Main Heading */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="text-5xl md:text-7xl font-bold mb-6 text-slate-900 dark:text-white"
                        >
                            Master NCERT
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-emerald-600 dark:from-sky-400 dark:to-emerald-400">
                                The Smart Way
                            </span>
                        </motion.h1>

                        {/* Subtitle */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 mb-8 max-w-3xl mx-auto"
                        >
                            Interactive lessons, AI-powered quizzes, and personalized learning paths for Classes 1-10
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                        >
                            <Link
                                to="/classes"
                                className="group px-8 py-4 rounded-xl text-lg font-semibold bg-sky-600 text-white hover:bg-sky-700 shadow-lg shadow-sky-200 dark:shadow-sky-900/30 transition-all hover:-translate-y-1 flex items-center gap-2"
                            >
                                Start Learning Now
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link
                                to="/register"
                                className="px-8 py-4 rounded-xl text-lg font-semibold bg-white dark:bg-gray-800 text-slate-700 dark:text-white border border-slate-200 dark:border-gray-700 hover:border-sky-500 dark:hover:border-sky-400 transition-all hover:-translate-y-1 shadow-sm"
                            >
                                Create Free Account
                            </Link>
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            {/* Stats Section */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
            >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-slate-100 dark:border-gray-700 text-center shadow-sm hover:shadow-md transition-all"
                        >
                            <div className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-600 to-emerald-600 dark:from-sky-400 dark:to-emerald-400 mb-2">
                                {stat.value}
                            </div>
                            <div className="text-slate-600 dark:text-gray-400 font-medium">
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Features Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-12"
                >
                    <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900 dark:text-white">
                        Everything You Need to Excel
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-gray-400 max-w-2xl mx-auto">
                        Powerful features designed to make your NCERT preparation effortless
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className={`${feature.bgColor} rounded-2xl p-6 border border-slate-100 dark:border-gray-700 hover:border-transparent hover:shadow-xl transition-all duration-300 group`}
                        >
                            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                <feature.icon className="w-7 h-7 text-white" />
                            </div>

                            <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">
                                {feature.title}
                            </h3>

                            <p className="text-slate-600 dark:text-gray-400 text-sm">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </Layout>
    )
}