# 📚 Village Digital Tutor

Welcome to **Village Digital Tutor**, an offline-friendly, comprehensive e-learning platform designed to bring structured tech-based education to students in rural and underserved areas.

## 🚀 Tech Stack

### Frontend
- **React 18** (via Vite) - Fast, modern UI development
- **Tailwind CSS** - For beautiful, responsive styling
- **React Router v6** - Seamless page navigation
- **Axios** - Handling API requests securely
- **Lucide React** - Clean and accessible icons

### Backend
- **Python 3.9+ & Flask** - Lightweight, robust backend framework
- **MySQL** - Secure and relational database storage
- **SQLAlchemy & PyMySQL** - ORM and database operations
- **JWT (JSON Web Tokens)** - Secure stateless authentication
- **Werkzeug** - Reliable password hashing and security

---

## ✨ Key Features

- **🔐 User Authentication**: Secure Login and Registration system with encrypted passwords and JWT tokens.
- **📊 Interactive Dashboard**: Visual tracking of user progress, recent activities, and learning metrics.
- **🗺️ Structured Learning Path**: Navigate seamlessly through the structured curriculum (Classes ➔ Subjects ➔ Chapters).
- **📝 Smart Quiz Engine**: Interactive multiple-choice questions with dynamic scoring, success thresholds, and immediate feedback.
- **📚 Resource Library**: Direct access to PDF textbook chapters, curated educational video links, and dynamic study notes.
- **🤖 AI Assistant**: Built-in chatbot to assist students with their educational queries and guide them through the platform.
- **📱 Responsive UI/UX**: Beautiful, web-based mobile-first design with built-in Light/Dark mode toggling for comfortable reading on any device.

---

## 🛠️ Local Installation & Setup

If you want to run this project locally, follow these steps:

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (v3.9 or higher)
- [MySQL Server](https://dev.mysql.com/downloads/installer/) (v8.0 or higher)

### 1. Database Setup
1. Open your MySQL client (like MySQL Workbench).
2. Create a new database named `ncert_db` (or your preferred name).
3. Ensure your MySQL server is running on the default port `3306`.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up your environment variables. Create a `.env` file in the `backend` directory:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASS=your_mysql_password
   DB_NAME=ncert_db
   SECRET_KEY=your_super_secret_key
   ```
5. Run the server. It will automatically initialize the tables and seed the initial data:
   ```bash
   python app.py
   ```
   *The backend will be available at `http://127.0.0.1:5000`*

### 3. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will be available at `http://localhost:5173`*

---

## 🤝 Contributing
Contributions, bug reports, and feature requests are always welcome! Feel free to open an issue or submit a Pull Request.

## 📝 License
This project is open-source and available under the [MIT License](LICENSE).
