import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { AdminBanner } from "@/components/admindashboard/AdminBanner";
import { AdminPerformanceChart } from "@/components/admindashboard/AdminPerformanceChart";
import { AdminCompletionProgress } from "@/components/admindashboard/AdminCompletionProgress";
import { AdminMessages } from "@/components/admindashboard/AdminMessages";
import { TopPerformers } from "@/components/dashboard/TopPerformers";
import { AdminCleander } from "@/components/admindashboard/AdminCleander";
import { UpcomingActivities } from "@/components/dashboard/UpcomingActivities";
import { AdminTodaySessions } from "@/components/admindashboard/AdminTodaySessions";
import { AdminUploadBook } from "@/components/admindashboard/AdminUploadBook";
import { AdminCards } from "@/components/admindashboard/AdminCard";
import { AdminUpcomingActivities } from "@/components/admindashboard/AdminUpcomingActivities";

import AdminCh from "@/components/admindashboard/Adminchart";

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
              <AdminBanner />
              <AdminCards />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AdminPerformanceChart />
                <AdminCompletionProgress />
                
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   <AdminTodaySessions />
                    <AdminCh/>
                <AdminMessages />
                <TopPerformers />
               
              </div>
            </div>
            

            <aside className="w-full xl:w-80 space-y-6 flex-shrink-0">
              <AdminCleander />
              <UpcomingActivities />
              <AdminUpcomingActivities />
              <AdminUploadBook />
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
