import axiosInstance from "./axiosConfig";

// Auth
export async function login(email, password) {
    return (await axiosInstance.post("/auth/login", { email, password })).data;
}

export async function register(name, email, password, grade) {
    return (
        await axiosInstance.post("/auth/register", { name, email, password, grade })
    ).data;
}

// Class → Subject → Chapter
export async function getClasses() {
    return (await axiosInstance.get("/classes")).data;
}

export async function getSubjects(cls) {
    return (await axiosInstance.get("/subjects", { params: { class: cls } })).data;
}

export async function getChapters(cls, subject) {
    return (
        await axiosInstance.get("/chapters", { params: { class: cls, subject } })
    ).data;
}

// Resources
export async function getResources(cls, subject) {
    return (
        await axiosInstance.get("/resources", { params: { class: cls, subject } })
    ).data;
}

// MCQs
export async function getMcqs(params) {
    return (await axiosInstance.get("/mcqs", { params })).data;
}

export async function checkMcq(mcq_id, selected) {
    return (await axiosInstance.post("/mcq/check", { mcq_id, selected })).data;
}

export async function generateMcqs(params) {
    return (await axiosInstance.post("/mcq/generate", params)).data;
}

// Admin uploads
export async function adminUpload(formData) {
    return (
        await axiosInstance.post("/admin/upload", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        })
    ).data;
}

// Activity tracking
export async function logActivity(payload) {
    return (await axiosInstance.post("/activity/event", payload)).data;
}

export async function getActivitySummary() {
    return (await axiosInstance.get("/activity/summary")).data;
}

export async function clearActivityHistory() {
    return (await axiosInstance.delete("/activity/history")).data;
}

// Chatbot
export async function askChatbot(message, context = null, history = []) {
    return (await axiosInstance.post("/chatbot/ask", { message, context, history })).data;
}

export async function getChatSuggestions(context = null) {
    const params = context ? { class: context.class, subject: context.subject, chapter: context.chapter } : {};
    return (await axiosInstance.get("/chatbot/suggestions", { params })).data;
}

export default axiosInstance;
