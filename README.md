# LifeSync – Your Personal Productivity Dashboard

LifeSync is a full-stack personal productivity web application designed to help users organize their daily activities and manage different aspects of their lives from one place.

It provides a centralized dashboard to manage tasks, track habits, monitor expenses, set goals, organize calendar events, and maintain quick notes.

## 🌐 Live Demo

**Live Application:** https://lifesync-production-cb838898.up.railway.app/

## ✨ Features

- **User Authentication** – Secure registration and login.
- **Dashboard** – Overview of productivity and activities.
- **Task Management** – Create, update, complete, and delete tasks.
- **Expense Tracker** – Manage and monitor expenses.
- **Habit Tracker** – Create habits and track daily progress.
- **Goal Management** – Set goals and monitor completion progress.
- **Calendar** – Organize and manage important events.
- **Quick Notes** – Create and manage personal notes.
- **Subscriptions** – Manage subscription records.
- **User Settings** – Manage personal account settings.
- **Responsive Design** – Works across desktop, tablet, and mobile devices.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- JavaScript
- Lucide React
- Recharts
- Axios

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

### Database
- MySQL
- mysql2

### Deployment & Tools
- Git & GitHub
- Railway (Frontend)
- Render (Backend)
- Aiven (Cloud Database)
- Visual Studio Code

## 🏗️ Project Architecture

LifeSync follows a full-stack architecture:

- React frontend handles the user interface.
- Express.js backend handles API requests and business logic.
- MySQL stores application data.
- JWT authentication protects user-specific routes and data.

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sudarshanchaudhary/LifeSync.git
```

### 2. Frontend Setup

```bash
cd LifeSync
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd Backend
npm install
```

Configure the required environment variables in a `.env` file before starting the backend.

Required environment variables:

```env
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
JWT_SECRET=
FRONTEND_URL=
```

Keep your credentials private. Never upload your `.env` file or database credentials to GitHub.

Start the backend using the start script configured in `Backend/package.json`.

## 🔐 Security

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected API routes.
- User-specific database queries.
- Environment variables for sensitive configuration.

## 📱 Responsive Interface

LifeSync is designed to provide a consistent experience across different screen sizes, including desktop, tablet, and mobile devices.

## 🚀 Future Enhancements

- Advanced analytics and productivity reports.
- Email notifications and reminders.
- Additional dashboard customization.
- More productivity insights.

## 👨‍💻 Developer

**LifeSync – Personal Productivity Management System**

Developed as a full-stack web development project.

---

⭐ If you find this project interesting, consider giving it a star on GitHub!
