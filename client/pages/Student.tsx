import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import CompletionProgress from "@/components/dashboard/CompletionProgress";
import { Messages } from "@/components/dashboard/Messages";
import { TopPerformers } from "@/components/dashboard/TopPerformers";
import { MyRank } from "@/components/dashboard/MyRank";
import { Calendar } from "@/components/dashboard/Calendar";
import { UpcomingActivities } from "@/components/dashboard/UpcomingActivities";
import { Studentcards } from "@/components/dashboard/StudentCard";
import Schedule from "@/components/dashboard/Schedule";

export default function Index() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        isOpen={isSidebarOpen}
       
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="flex-1 overflow-auto">
          <div className="flex flex-col xl:flex-row gap-6 p-4 lg:p-6">
            <div className="flex-1 min-w-0 space-y-6">
              <WelcomeBanner />
                <Studentcards />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Schedule />
                <CompletionProgress />


              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
               <PerformanceChart />
                <TopPerformers />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MyRank />
                
              </div>
            </div>

            <aside className="w-full xl:w-80 space-y-6 flex-shrink-0">
              <Calendar />
              <UpcomingActivities />
              <Messages />
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
