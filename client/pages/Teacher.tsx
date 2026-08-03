import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { TeacherBanner } from "@/components/teacherdashboard/TeacherBanner";
import { TeacherPerformanceChart } from "@/components/teacherdashboard/TeacherPerformanceChart";
import { TeacherCompletionProgress } from "@/components/teacherdashboard/TeacherCompletionProgress";
import { Messages } from "@/components/dashboard/Messages";
import { TopPerformers } from "@/components/dashboard/TopPerformers";
import { TeacherCleander } from "@/components/teacherdashboard/TeacherCleander";
import { UpcomingActivities } from "@/components/dashboard/UpcomingActivities";
import { TodaySessions } from "@/components/teacherdashboard/TodaySessions";
import { UncheckedAssignments } from "@/components/teacherdashboard/UncheckedAssignments";
import { UploadBook } from "@/components/teacherdashboard/UploadBook";
import { StatsCards } from "@/components/teacherdashboard/StatsCard";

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
              <TeacherBanner />
              <StatsCards />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TeacherPerformanceChart />
                <TeacherCompletionProgress />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   <TodaySessions />
                  <UncheckedAssignments/>
                <Messages />
                <TopPerformers />
              </div>
            </div>
            

            <aside className="w-full xl:w-80 space-y-6 flex-shrink-0">
              <TeacherCleander />
              <UpcomingActivities />
              <UploadBook />
            
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
