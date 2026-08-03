import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Construction } from "lucide-react";

interface ClassesPageProps {
  title: string;
  description?: string;
}

export function ClassesPage({ title, description }: ClassesPageProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
       
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />


<main className="min-h-screen bg-gradient-to-br from-[#0f0f0f] to-[#1a1a1a] p-8">
  <div className="grid grid-cols-1 gap-6  max-w-2xl  mx-auto">

    {["F-11", "F-16", "F-22"].map((item) => (
      <div
        key={item}
        onClick={() => setSelectedClass(item)}
        className={`
          relative overflow-hidden
          rounded-2xl p-8 text-center text-2xl font-semibold
          cursor-pointer transition-all duration-300
          backdrop-blur-xl border
          
          ${selectedClass === item
            ? "bg-white/90 text-black border-white shadow-2xl scale-[1.03]"
            : "bg-white/5 text-white border-white/10 hover:bg-white/10 hover:scale-[1.02] hover:shadow-xl"}
        `}
      >
        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500" />

        <span className="relative z-10 tracking-wide">
          {item}
        </span>
      </div>
    ))}

  </div>
</main>


      </div>
    </div>
  );
}
