function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function TeacherBanner() {
  const displayName = localStorage.getItem("displayName") || "Teacher";
  const name = displayName.split(" ")[0];
  const initials = getInitials(displayName);
  return (
    <div className="relative rounded-2xl p-6 overflow-hidden bg-gradient-to-br from-teal-600 via-teal-500 to-cyan-600">
      <div className="absolute inset-0">
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-white/5" />
        <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/5" />
        <div className="absolute top-1/2 right-1/3 w-14 h-14 rounded-full bg-white/[0.07]" />
        <div className="absolute top-1/4 left-1/2 w-10 h-10 rounded-full bg-white/[0.05]" />
      </div>
      <div className="relative z-10 flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {name}
          </h1>
          <p className="text-teal-100 text-sm max-w-md">
            You&apos;ve completed <span className="font-semibold text-white">70%</span> of this month&apos;s sessions — keep inspiring your students.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div className="w-36 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full w-[70%] bg-white rounded-full" />
            </div>
            <span className="text-xs text-teal-100">70%</span>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/40 shadow-lg shadow-black/10">
            <span className="text-lg font-bold text-white">{initials}</span>
          </div>
          <span className="text-[10px] text-teal-200 font-medium uppercase tracking-wider">Teacher</span>
        </div>
      </div>
    </div>
  );
}
