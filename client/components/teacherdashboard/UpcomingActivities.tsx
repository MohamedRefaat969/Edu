export function UpcomingActivities() {
  const activities = [
    { title: "Math Exam", date: "20 July" },
    { title: "Physics Quiz", date: "22 July" },
  ];

  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="font-bold mb-4">الفعاليات القادمة</h2>

      <div className="space-y-3">
        {activities.map((a, i) => (
          <div key={i} className="flex justify-between">
            <span>{a.title}</span>
            <span className="text-sm text-muted-foreground">
              {a.date}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}