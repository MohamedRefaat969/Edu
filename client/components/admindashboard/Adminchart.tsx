import { useEffect, useState } from "react";

export default function Adminch() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setStats(json.data);
      })
      .catch(() => {});
  }, []);

  const males = stats?.totalMales ?? 0;
  const females = stats?.totalFemales ?? 0;
  const total = males + females;
  const malePercent = total > 0 ? (males / total) * 100 : 0;
  const femalePercent = total > 0 ? (females / total) * 100 : 100;

  return (
    <div className="bg-gray-700 p-4 rounded-xl shadow w-full flex flex-col items-center">
      <h3 className="text-lg font-bold mb-4">Students</h3>

      <div
        style={{
          width: "150px",
          height: "150px",
          borderRadius: "50%",
          background: `conic-gradient(
            #3b82f6 0% ${malePercent}%,
            #ec4899 ${malePercent}% 100%
          )`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "90px",
            height: "90px",
            background: "white",
            borderRadius: "50%",
          }}
        />
      </div>

      <div className="flex gap-4 mt-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
           <span>Males ({Math.round(malePercent)}%)</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-pink-500 rounded-full"></span>
         <span>Females ({Math.round(femalePercent)}%)</span>
        </div>
      </div>
    </div>
  );
}
