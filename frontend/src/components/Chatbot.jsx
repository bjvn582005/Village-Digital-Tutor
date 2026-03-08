import React, { useState, useRef, useEffect } from 'react';
import { askChatbot, getChatSuggestions } from '../api/api';

export default function Chatbot({ context = null }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            // Load suggestions when chat opens
            loadSuggestions();
            // Add welcome message
            setMessages([{
                role: 'assistant',
                content: context
                    ? `Hi! I'm here to help you with ${context.subject}${context.chapter ? ` - ${context.chapter}` : ''}. Ask me anything!`
                    : "Hi! I'm your NCERT study assistant. Ask me anything about your studies!"
            }]);
        }
    }, [isOpen]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const loadSuggestions = async () => {
        try {
            const data = await getChatSuggestions(context);
            setSuggestions(data.suggestions || []);
        } catch (error) {
            console.error('Failed to load suggestions:', error);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const sendMessage = async (messageText = null) => {
        const text = messageText || input.trim();
        if (!text || loading) return;

        const userMessage = { role: 'user', content: text };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const history = messages.map(m => ({ role: m.role, content: m.content }));
            const response = await askChatbot(text, context, history);

            if (response.success) {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: response.response
                }]);
            } else {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: response.response || 'Sorry, I encountered an error. Please try again.'
                }]);
            }
        } catch (error) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Sorry, I couldn\'t process your request. Please try again.'
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const clearChat = () => {
        setMessages([{
            role: 'assistant',
            content: context
                ? `Chat cleared! How can I help you with ${context.subject}?`
                : "Chat cleared! What would you like to know?"
        }]);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Chat Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="group relative w-16 h-16 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 flex items-center justify-center"
                >
                    <span className="text-3xl">💬</span>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="glass-dark rounded-3xl shadow-2xl w-96 h-[600px] flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">🤖</span>
                            <div>
                                <h3 className="font-bold text-white">Study Assistant</h3>
                                <p className="text-xs text-indigo-100">
                                    {context ? `${context.subject}` : 'NCERT Helper'}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={clearChat}
                                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                                title="Clear chat"
                            >
                                <span className="text-white text-lg">🗑️</span>
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <span className="text-white text-xl">✕</span>
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[80%] rounded-2xl p-3 ${msg.role === 'user'
                                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                                            : 'bg-white/10 text-white border border-white/20'
                                        }`}
                                >
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white/10 rounded-2xl p-3 border border-white/20">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Suggestions */}
                    {messages.length === 1 && suggestions.length > 0 && (
                        <div className="px-4 pb-2">
                            <p className="text-xs text-gray-300 mb-2">Quick questions:</p>
                            <div className="flex flex-wrap gap-2">
                                {suggestions.slice(0, 3).map((suggestion, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => sendMessage(suggestion)}
                                        className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white border border-white/20 transition-colors"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Input */}
                    <div className="p-4 border-t border-white/10">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Ask me anything..."
                                className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                disabled={loading}
                            />
                            <button
                                onClick={() => sendMessage()}
                                disabled={!input.trim() || loading}
                                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl text-white font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                ➤
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
