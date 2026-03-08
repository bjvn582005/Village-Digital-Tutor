import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getMcqs, checkMcq, logActivity, generateMcqs } from "../api/api";
import useActivityTimer from "../hooks/useActivityTimer";
import Layout from "../components/Layout";

function useQuery() {
    return new URLSearchParams(useLocation().search);
}

export default function Quiz() {
    const q = useQuery();
    const classNo = parseInt(q.get("class") || "0");
    const subject = q.get("subject") || "";
    const chapter = q.get("chapter") || "";
    const [mcqs, setMcqs] = useState([]);
    const [answers, setAnswers] = useState({});
    const [score, setScore] = useState(0);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        if (!classNo || !subject || !chapter) return;

        const fetchOrGenerate = async () => {
            setLoading(true);
            try {
                const data = await getMcqs({ class: classNo, subject, chapter, per_page: 100 });
                if (data.mcqs && data.mcqs.length > 0) {
                    setMcqs(data.mcqs);
                } else {
                    setGenerating(true);
                    try {
                        const genData = await generateMcqs({ class: classNo, subject, chapter, count: 5 });
                        if (genData.success && genData.questions) {
                            const newData = await getMcqs({ class: classNo, subject, chapter, per_page: 100 });
                            setMcqs(newData.mcqs || []);
                        }
                    } catch (err) {
                        console.error("Generation failed", err);
                    } finally {
                        setGenerating(false);
                    }
                }
            } catch (err) {
                console.error("Failed to load quiz", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOrGenerate();
    }, [classNo, subject, chapter]);

    useActivityTimer('quiz_session', { class_level: classNo, subject, chapter });

    async function submitAnswer(mcqId, optionKey) {
        if (answers[mcqId]) return;
        try {
            const res = await checkMcq(mcqId, optionKey);
            setAnswers((s) => ({ ...s, [mcqId]: { selected: optionKey, correct: res.correct } }));
            if (res.correct) setScore((s) => s + 1);
            logActivity({
                event_type: 'quiz_attempt',
                class_level: classNo,
                subject,
                chapter,
                quiz_id: mcqId,
                duration_seconds: 0,
                correct: res.correct,
            }).catch(() => { });
        } catch (err) {
            console.error(err);
        }
    }

    if (loading || generating) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[50vh]">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 mb-6"></div>
                    <p className="text-xl font-medium text-gray-700">
                        {generating ? "🤖 Generating AI Questions..." : "📚 Loading Quiz..."}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">This will only take a moment</p>
                </div>
            </Layout>
        );
    }

    if (mcqs.length === 0) {
        return (
            <Layout>
                <div className="text-center py-16 glass p-12 rounded-3xl">
                    <div className="text-6xl mb-4">📝</div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">No Questions Available</h2>
                    <p className="text-gray-600">We couldn't find questions for this chapter.</p>
                </div>
            </Layout>
        );
    }

    const answeredCount = Object.keys(answers).length;
    const progress = (answeredCount / mcqs.length) * 100;
    const isComplete = answeredCount === mcqs.length;

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 pb-12">
                {/* Header */}
                <div className="glass p-6 rounded-3xl mb-6 sticky top-20 z-10 shadow-lg">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-1">{chapter}</h1>
                            <p className="text-indigo-600 font-semibold">{subject}</p>
                        </div>
                        <div className="text-center">
                            <div className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                                {score}
                            </div>
                            <div className="text-sm text-gray-500 font-medium">out of {mcqs.length}</div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative">
                        <div className="flex justify-between text-xs text-gray-600 font-medium mb-2">
                            <span>Progress</span>
                            <span>{answeredCount}/{mcqs.length} answered</span>
                        </div>
                        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500 ease-out rounded-full"
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                    </div>

                    {isComplete && (
                        <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl">
                            <div className="flex items-center gap-3">
                                <div className="text-3xl">🎉</div>
                                <div>
                                    <p className="font-bold text-green-800">Quiz Complete!</p>
                                    <p className="text-sm text-green-600">
                                        You scored {score} out of {mcqs.length} ({Math.round((score / mcqs.length) * 100)}%)
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Questions */}
                <div className="space-y-6">
                    {mcqs.map((m, idx) => {
                        const answered = !!answers[m.id];

                        return (
                            <div
                                key={m.id}
                                className={`glass-dark p-8 rounded-3xl transition-all duration-300 ${answered ? 'card-hover' : 'hover:shadow-xl'}`}
                            >
                                <div className="flex gap-4">
                                    <div className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full font-bold text-lg transition-all ${answered
                                            ? (answers[m.id].correct ? 'bg-green-500 text-white' : 'bg-red-500 text-white')
                                            : 'bg-indigo-100 text-indigo-600'
                                        }`}>
                                        {answered && (answers[m.id].correct ? '✓' : '✗') || (idx + 1)}
                                    </div>
                                    <div className="flex-grow">
                                        <h3 className="text-xl font-semibold text-gray-100 mb-6 leading-relaxed">
                                            {m.question}
                                        </h3>
                                        <div className="grid grid-cols-1 gap-3">
                                            {Object.entries(m.options).map(([k, v]) => {
                                                const isSelected = answers[m.id]?.selected === k;
                                                const isCorrect = answers[m.id]?.correct && isSelected;
                                                const isWrong = answers[m.id] && !answers[m.id].correct && isSelected;

                                                let btnClass = "group relative p-4 text-left border-2 border-white/20 rounded-2xl transition-all duration-200 cursor-pointer hover:border-indigo-400 hover:bg-white/10 hover:-translate-y-1 hover:shadow-lg";
                                                if (isSelected) {
                                                    if (isCorrect) btnClass = "p-4 text-left border-2 border-green-400 bg-green-500/20 text-white font-medium shadow-lg shadow-green-500/20";
                                                    else if (isWrong) btnClass = "p-4 text-left border-2 border-red-400 bg-red-500/20 text-white font-medium shadow-lg shadow-red-500/20";
                                                }

                                                return (
                                                    <button
                                                        key={k}
                                                        onClick={() => submitAnswer(m.id, k)}
                                                        disabled={!!answers[m.id]}
                                                        className={btnClass}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-white/20 font-bold text-sm">
                                                                {k}
                                                            </span>
                                                            <span className="text-white">{v}</span>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {answers[m.id] && (
                                            <div className={`mt-4 p-4 rounded-2xl flex items-center gap-3 ${answers[m.id].correct
                                                    ? "bg-green-500/20 border-2 border-green-400"
                                                    : "bg-red-500/20 border-2 border-red-400"
                                                }`}>
                                                <span className="text-2xl">{answers[m.id].correct ? '🎯' : '💡'}</span>
                                                <span className="font-semibold text-white">
                                                    {answers[m.id].correct ? "Perfect! That's correct!" : "Not quite. Keep learning!"}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Layout>
    );
}
