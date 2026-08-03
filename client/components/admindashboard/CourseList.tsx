const courses = [
  { id: 1, title: "React Basics" },
  { id: 2, title: "Math Course" },
  { id: 1, title: "React Basics" },
  { id: 2, title: "Math Course" },
  { id: 1, title: "React Basics" },
  { id: 2, title: "Math Course" },

];

export function CourseList() {
  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="text-lg font-bold mb-4">courses</h2>

      {courses.map((course) => (
        <div
          key={course.id}
          className="p-2 border-b flex justify-between"
        >
          <span>{course.title}</span>
          <button className="text-red-500">del</button>
        </div>
      ))}
    </div>
  );
}