"use client";

import { useDashboardCollection } from "@/lib/dashboardData";

// تعريف الواجهة مع إضافة id اختياري لأن الفايربيس بيرجع id
interface ProgressItem {
  id?: string;
  name: string;
  chapter: string;
  percentage: number;
  color: string;
}

export function TeacherCompletionProgress() {
  const teacherId = "teacher_01";

  // جلب البيانات لايف من الكولكشن الفرعية progress
  const { data: progressItems, loading } = useDashboardCollection<ProgressItem>(
    `teacherd_dashboard/${teacherId}/progress`
  );

  // عرض حالة التحميل لو البيانات لسة بتيجي
  if (loading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6 flex justify-center items-center h-64">
        <p className="text-muted-foreground">Loading progress...</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-foreground mb-6">
        Sessions Progress
      </h2>

      <div className="space-y-5">
        {progressItems.map((item, index) => (
          <div key={item.id || index}>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  {item.name}
                </h3>
                <p className="text-xs text-muted-foreground">{item.chapter}</p>
              </div>
              <span className="text-sm font-semibold text-foreground">
                {item.percentage}%
              </span>
            </div>
            <div className="relative w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        ))}
        
        {/* لو مفيش داتا لسة متسجلة في الفايربيس */}
        {progressItems.length === 0 && (
          <p className="text-sm text-muted-foreground text-center mt-4">
            No progress data found.
          </p>
        )}
      </div>
    </div>
  );
}