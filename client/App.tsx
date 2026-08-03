import "./global.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin.tsx";
import Teacher from "./pages/Teacher.tsx";
import Student from "./pages/Student.tsx";
import { Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";
import Classes from "./pages/Classes";
import Documents from "./pages/Documents";
import Bookmarks from "./pages/Bookmarks";
import MessagesPage from "./pages/MessagesPage";
import Settings from "./pages/Settings";
import Upcoming from "./pages/Upcoming";
import NotFound from "./pages/NotFound";
import Translate from "./pages/Translate";
import Ai from "./pages/Ai";
import Progress from "./pages/Progress";
import Videos from "./pages/Videos";
import ProtectedRoute from "@/components/ProtectedRoute";
import { LanguageProvider } from "@/lib/i18n";
import { ActivityHeartbeat } from "@/components/ActivityHeartbeat";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <LanguageProvider>
      <BrowserRouter>
      <ActivityHeartbeat />
     <Routes>
  <Route path="/" element={<Navigate to="/login" />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><Admin /></ProtectedRoute>} />
  <Route path="/teacher" element={<ProtectedRoute requiredRole="teacher"><Teacher /></ProtectedRoute>} />
  <Route path="/student" element={<ProtectedRoute requiredRole="student"><Student /></ProtectedRoute>} />
  <Route path="/classes" element={<ProtectedRoute><Classes /></ProtectedRoute>} />
  <Route path="/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
  <Route path="/bookmarks" element={<ProtectedRoute><Bookmarks /></ProtectedRoute>} />
  <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
  <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
   <Route path="/translate" element={<ProtectedRoute><Translate /></ProtectedRoute>} />
  <Route path="/Ai" element={<ProtectedRoute><Ai /></ProtectedRoute>} />
   <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
   <Route path="/upcoming" element={<ProtectedRoute><Upcoming /></ProtectedRoute>} />
  <Route path="/videos" element={<ProtectedRoute><Videos /></ProtectedRoute>} />
  <Route path="*" element={<NotFound />} />
</Routes>
      </BrowserRouter>
      </LanguageProvider>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
