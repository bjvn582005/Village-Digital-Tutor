import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axiosInstance from '../api/axiosConfig'
import Layout from '../components/Layout'
import useActivityTimer from '../hooks/useActivityTimer'
import { logActivity } from '../api/api'

export default function MCQs() {
    const [searchParams] = useSearchParams()
    const queryClass = searchParams.get('class')
    const querySubject = searchParams.get('subject')

    const [classes, setClasses] = useState([])
    const [subjects, setSubjects] = useState([])
    const [selectedClass, setSelectedClass] = useState(queryClass || '')
    const [selectedSubject, setSelectedSubject] = useState(querySubject || '')

    const [mcqs, setMcqs] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [answers, setAnswers] = useState({})
    const [results, setResults] = useState({})

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const response = await axiosInstance.get('/classes')
                setClasses(response.data.classes || [])
            } catch (err) {
                console.error('Failed to load classes', err)
                setError('Unable to load classes')
            }
        }
        fetchClasses()
    }, [])

    useEffect(() => {
        if (!selectedClass) {
            setSubjects([])
            setSelectedSubject('')
            return
        }

        const fetchSubjects = async () => {
            try {
                const response = await axiosInstance.get(`/subjects?class=${selectedClass}`)
                setSubjects(response.data.subjects || [])
                // If current subject no longer exists, reset
                if (selectedSubject && !response.data.subjects?.includes(selectedSubject)) {
                    setSelectedSubject('')
                }
            } catch (err) {
                console.error('Failed to load subjects', err)
                setError('Unable to load subjects for the selected class')
            }
        }

        fetchSubjects()
    }, [selectedClass])

    useEffect(() => {
        if (queryClass && querySubject) {
            setSelectedClass(queryClass)
            setSelectedSubject(querySubject)
            fetchMCQs(queryClass, querySubject)
        }
    }, [queryClass, querySubject])

    const fetchMCQs = async (cls = selectedClass, subj = selectedSubject) => {
        if (!cls || !subj) {
            setError('Please choose class and subject to load MCQs')
            return
        }
        setError('')
        setLoading(true)
        setAnswers({})
        setResults({})
        try {
            const response = await axiosInstance.get(`/mcqs?class=${cls}&subject=${encodeURIComponent(subj)}&per_page=10`)
            setMcqs(response.data.mcqs || [])
        } catch (err) {
            setError('Failed to fetch MCQs')
            console.error('Error:', err)
            setMcqs([])
        } finally {
            setLoading(false)
        }
    }

    const handleSelectAnswer = (mcqId, option) => {
        setAnswers(prev => ({
            ...prev,
            [mcqId]: option
        }))
    }

    const handleCheckAnswer = async (mcq) => {
        const selectedAnswer = answers[mcq.id]
        if (!selectedAnswer) {
            alert('Please select an answer')
            return
        }

        try {
            const response = await axiosInstance.post('/mcq/check', {
                mcq_id: mcq.id,
                selected: selectedAnswer
            })

            setResults(prev => ({
                ...prev,
                [mcq.id]: response.data
            }))
            logActivity({
                event_type: 'quiz_attempt',
                class_level: selectedClass,
                subject: selectedSubject,
                quiz_id: mcq.id,
                duration_seconds: 0,
                correct: response.data.correct,
            }).catch(() => { })
        } catch (err) {
            alert('Error checking answer')
            console.error('Error:', err)
        }
    }

    useActivityTimer('mcq_practice', { class_level: selectedClass, subject: selectedSubject })

    return (
        <Layout>
            <h1 className="text-3xl font-bold mb-6">Practice MCQs</h1>

            <div className="bg-white p-4 rounded shadow mb-6 grid gap-4 md:grid-cols-3">
                <div>
                    <label className="block text-sm font-medium mb-1">Class</label>
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                    >
                        <option value="">Select class</option>
                        {classes.map((cls) => (
                            <option key={cls} value={cls}>{cls}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Subject</label>
                    <select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                        disabled={!subjects.length}
                    >
                        <option value="">Select subject</option>
                        {subjects.map((subj) => (
                            <option key={subj} value={subj}>{subj}</option>
                        ))}
                    </select>
                </div>
                <div className="flex items-end">
                    <button
                        onClick={() => fetchMCQs()}
                        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-60"
                        disabled={!selectedClass || !selectedSubject || loading}
                    >
                        {loading ? 'Loading...' : 'Load MCQs'}
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                    {error}
                </div>
            )}

            {!loading && mcqs.length === 0 && !error && (
                <div className="text-center text-gray-600">No MCQs found for this selection.</div>
            )}

            <div className="space-y-6">
                {mcqs.map((mcq) => (
                    <div key={mcq.id} className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-lg font-bold mb-4">{mcq.question}</h3>

                        <div className="space-y-2 mb-4">
                            {['A', 'B', 'C', 'D'].map(option => (
                                <label key={option} className="flex items-center">
                                    <input
                                        type="radio"
                                        name={`mcq-${mcq.id}`}
                                        value={option}
                                        checked={answers[mcq.id] === option}
                                        onChange={() => handleSelectAnswer(mcq.id, option)}
                                        className="mr-2"
                                    />
                                    <span>{option}. {mcq.options[option]}</span>
                                </label>
                            ))}
                        </div>

                        <button
                            onClick={() => handleCheckAnswer(mcq)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Check Answer
                        </button>

                        {results[mcq.id] && (
                            <div className={`mt-4 p-3 rounded ${results[mcq.id].correct ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {results[mcq.id].correct ? '✅ Correct!' : `❌ Wrong. Correct answer: ${results[mcq.id].correct_answer}`}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </Layout>
    )
}