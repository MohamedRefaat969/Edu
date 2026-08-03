import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Construction, icons } from "lucide-react";

interface DocumentsPageProps {
  title: string;
  description?: string;
}


 const items = [
  { title: "Math-book", file: "math.pdf", icon: "📕" },
  { title: "English-book", file: "english.pdf", icon: "📕" },
  { title: "Analog-book", file: "analog.pdf", icon: "📕" },
  { title: "It-book", file: "it.pdf", icon: "📕" },
  { title: "national-book", file: "national.pdf", icon: "📕" },
  { title: "physics-book", file: "physics.pdf", icon: "📕" },
 
  { title: "It-exam", file: "it exam.pdf", icon: "📝" },
  { title: "It&Analog-Exam1", file: "it&analog-exam1.pdf", icon: "📝" },
  { title: "It&Analog-Exam2", file: "it&analog-exam2.pdf", icon: "📝" },
  { title: "It&Analog-Exam3", file: "it&analog-exam3.pdf", icon: "📝" },
  { title: "National-Exam ", file: "national-exam.pdf", icon: "📝" },
]

export function DocumentsPage({ title, description }: DocumentsPageProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
       
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />

<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
  {items.map((item, index) => (
    <a className="
  bg-white/5
  border border-white/10
  rounded-xl
  p-5
  flex items-center justify-between
  backdrop-blur
  transition-colors duration-300
  hover:bg-white/10
  hover:border-white/20
  hover:shadow-lg

  focus:outline-none
  focus:ring-0
"


      key={index}
      href={`/books/${item.file}`}
      target="_blank"
  
    >
      <div>
        <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
        <p className="text-sm text-muted-foreground">Click to open PDF</p>
      </div>
      <span className="text-3xl">{item.icon}</span>
    </a>
  ))}
</div>
      </div>
    </div>
  );
}
