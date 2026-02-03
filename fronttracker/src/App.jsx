import { Routes, Route } from 'react-router-dom'
import Home from '@/pages/Home'
import { Login } from '@/pages/Login'
import { Register } from '@/pages/Register'
import ToDoList from '@/pages/ToDoList'
import ForgotPassword from '@/pages/ForgotPassword'
import CalendarPage from '@/pages/Calendar'
import ObjectivesPage from './pages/Objectives'
import ObjectiveProgress from './pages/ObjectiveProgress'
import Suggestions from './pages/Suggestions'

function App() {
  return (
    <div className="font-sans">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/daily-tasks" element={<ToDoList />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/objectives" element={<ObjectivesPage />} />
        <Route path="/objectives/:goalId/progress" element={<ObjectiveProgress />} />
        <Route path="/suggestions" element={<Suggestions />} />
      </Routes>
      </div>
  )
}

export default App
