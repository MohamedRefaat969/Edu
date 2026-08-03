function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AdminBanner() {
  const displayName = localStorage.getItem("displayName") || "Admin";
  const name = displayName.split(" ")[0];
  const initials = getInitials(displayName);
  return (
    <div className="relative rounded-2xl p-6 overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600">
      <div className="absolute inset-0">
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/5" />
        <div className="absolute -bottom-6 -left-6 w-28 h-28 rounded-full bg-white/5" />
        <div className="absolute top-1/3 left-2/3 w-16 h-16 rounded-full bg-white/[0.07]" />
        <div className="absolute bottom-1/4 right-1/3 w-12 h-12 rounded-full bg-white/[0.05]" />
      </div>
      <div className="relative z-10 flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white">
            Hello, {name}
          </h1>
          <p className="text-indigo-100 text-sm max-w-md">
            You&apos;ve reached <span className="font-semibold text-white">90%</span> of this month&apos;s target — full access granted.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div className="w-36 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full w-[90%] bg-white rounded-full" />
            </div>
            <span className="text-xs text-indigo-100">90%</span>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/40 shadow-lg shadow-black/10">
            <span className="text-lg font-bold text-white">{initials}</span>
          </div>
          <span className="text-[10px] text-indigo-200 font-medium uppercase tracking-wider">Admin</span>
        </div>
      </div>
    </div>
  );
}
