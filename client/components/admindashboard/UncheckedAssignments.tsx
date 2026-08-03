export function UncheckedAssignments() {
  const assignments = [
    { student: "Ahmed", subject: "Math HW" },
    { student: "Sara", subject: "Math Quiz" },
  ];

  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="font-bold mb-4">UncheckedAssignments</h2>

      <div className="space-y-3">
        {assignments.map((a, i) => (
          <div key={i} className="flex justify-between items-center">
            <div>
              <p className="font-medium">{a.student}</p>
              <p className="text-sm text-muted-foreground">
                {a.subject}
              </p>
            </div>

            <button className="text-blue-500">
              Check
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}