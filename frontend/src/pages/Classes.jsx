import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Languages, Globe, Trophy, GraduationCap } from 'lucide-react'
import Layout from '../components/Layout'

export default function Classes() {
    const navigate = useNavigate()
    const [selectedCategory, setSelectedCategory] = useState(null)

    const categories = [
        {
            id: 'stem',
            title: 'STEM Mastery',
            icon: '🧠',
            description: 'Mathematics & Science',
            color: 'from-blue-500 to-cyan-500',
            subjects: ['Mathematics', 'Science']
        },
        {
            id: 'languages',
            title: 'Languages',
            icon: '📖',
            description: 'English, Hindi & Regional',
            color: 'from-purple-500 to-pink-500',
            subjects: ['English', 'Hindi']
        },
        {
            id: 'social',
            title: 'Social Studies',
            icon: '🌍',
            description: 'History, Geography & Civics',
            color: 'from-orange-500 to-red-500',
            subjects: ['Social Science', 'History', 'Geography', 'Civics']
        },
        {
            id: 'competitive',
            title: 'Competitive Prep',
            icon: '🚀',
            description: 'Foundation for competitive exams',
            color: 'from-green-500 to-emerald-500',
            subjects: ['All Subjects']
        }
    ]

    const classes = Array.from({ length: 10 }, (_, i) => ({
        number: i + 1,
        label: `Class ${i + 1}`,
        description: i < 5 ? 'Primary Education' : 'Secondary Education'
    }))

    const handleClassClick = (classNum) => {
        navigate(`/subjects?class=${classNum}`)
    }

    return (
        <Layout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                        Choose Your Class
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                        Get instant access to subjects, chapter resources, MCQs and progress tracking tailor-made for your grade
                    </p>
                </motion.div>

                {/* Category Selection */}
                {!selectedCategory && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
                            Step 1: Choose Your Focus Area
                        </h2>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                            {categories.map((category, index) => (
                                <motion.button
                                    key={category.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ y: -5, scale: 1.02 }}
                                    onClick={() => setSelectedCategory(category.id)}
                                    className="group relative p-6 rounded-2xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-300 text-left"
                                >
                                    <div className="text-5xl mb-4">{category.icon}</div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                        {category.title}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                        {category.description}
                                    </p>
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Class Selection */}
                {selectedCategory && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Step 2: Select Your Class
                            </h2>
                            <button
                                onClick={() => setSelectedCategory(null)}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                                ← Back to Categories
                            </button>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {classes.map((cls, index) => (
                                <motion.button
                                    key={cls.number}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleClassClick(cls.number)}
                                    className="group relative p-6 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg hover:shadow-2xl transition-all duration-300"
                                >
                                    <div className="text-center">
                                        <GraduationCap className="w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                                        <div className="text-3xl font-bold mb-1">{cls.number}</div>
                                        <div className="text-sm opacity-90">{cls.description}</div>
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Or Direct Class Selection */}
                {!selectedCategory && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="mt-16"
                    >
                        <div className="text-center mb-8">
                            <div className="inline-block px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-sm font-medium mb-4">
                                OR
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                Jump Directly to Your Class
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400">
                                Skip categories and select your class directly
                            </p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {classes.map((cls, index) => (
                                <motion.button
                                    key={cls.number}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.5 + index * 0.05 }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleClassClick(cls.number)}
                                    className="p-6 rounded-2xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-300 group"
                                >
                                    <div className="text-center">
                                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl group-hover:scale-110 transition-transform">
                                            {cls.number}
                                        </div>
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                            Class {cls.number}
                                        </div>
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </Layout>
    )
}