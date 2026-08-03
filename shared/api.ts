export interface DemoResponse {
  message: string;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  model?: string;
}

export interface ChatResponse {
  message: ChatMessage;
}

export interface TranslateRequest {
  text: string;
  sourceLang?: string;
  targetLang: string;
}

export interface TranslateResponse {
  translatedText: string;
  sourceLang: string;
  targetLang: string;
}

export interface DocumentItem {
  id?: string;
  title: string;
  fileName: string;
  fileSize?: number;
  type: "book" | "exam" | "assignment" | "other";
  uploadDate: string;
  icon?: string;
  status?: "done" | "unsolved";
  createdBy?: string;
  createdByName?: string;
}

export interface ClassItem {
  id?: string;
  name: string;
  code: string;
  instructor: string;
  students: number;
  schedule: string;
  description: string;
  meetLink?: string;
}

export interface BookmarkItem {
  id?: string;
  title: string;
  url: string;
  type: "document" | "class" | "link";
  createdAt: string;
}

export interface SettingsData {
  theme: "dark" | "light";
  notifications: boolean;
  language: string;
  displayName: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserInfo {
  role: "admin" | "teacher" | "student";
  displayName: string;
  token: string;
  email: string;
}

export interface LoginResponse {
  role: "admin" | "teacher" | "student";
  displayName: string;
  token: string;
  email: string;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  sender: string;
  text: string;
  time: string;
  isMe: boolean;
}

export interface ConversationItem {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  online: boolean;
}

export interface StatsResponse {
  totalStudents: number;
  totalTeachers: number;
  totalAdmins: number;
  totalUsers: number;
  totalClasses: number;
  totalDocuments: number;
  totalAssignments: number;
  totalRevenue: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
  role: "student" | "teacher";
}
