const books = [
  { id: 1, name: "Physics PDF" },
  { id: 2, name: "Chemistry Notes" },
  { id: 3, name: "React Basics" },
  { id: 4, name: "Math pdf" },
  { id: 5, name: "analog pdf" },
];

export function BookList() {
  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="text-lg font-bold mb-4">books</h2>

      {books.map((book) => (
        <div
          key={book.id}
          className="p-2 border-b flex justify-between"
        >
          <span>{book.name}</span>
          <button className="text-red-500">del</button>
        </div>
      ))}
    </div>
  );
}