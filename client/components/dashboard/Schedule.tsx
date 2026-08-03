export default function Schedule() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu"];

  const schedule = [
    {
      time: "9:00",
      Sun: "Math",
      Mon: "English",
      Tue: "Science",
      Wed: "Math",
      Thu: "Arabic",
    },
    {
      time: "11:00",
      Sun: "Physics",
      Mon: "Math",
      Tue: "English",
      Wed: "Biology",
      Thu: "Science",
    },
    {
      time: "1:00",
      Sun: "Arabic",
      Mon: "Chemistry",
      Tue: "Math",
      Wed: "English",
      Thu: "Sports",
    },
  ];

  return (
    <div className="bg-blue-500 p-4 rounded-xl shadow w-full overflow-x-auto">
      <h3 className="text-lg font-bold mb-4">Weekly Schedule</h3>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-blue-400 text-white">
            <th className="p-2 border">Time</th>
            {days.map((day) => (
              <th key={day} className="p-2 border">
                {day}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {schedule.map((row, index) => (
            <tr key={index}>
              <td className="p-2 border font-semibold">{row.time}</td>
              {days.map((day) => (
                <td key={day} className="p-2 border text-center">
                  {row[day]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}