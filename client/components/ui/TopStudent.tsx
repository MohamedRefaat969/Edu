const TopStudents = () => {
  const students = [
    { name: "Ahmed", score: 98 },
    { name: "Salma", score: 95 },
    { name: "Omar", score: 93 },
  ];

  return (
    <div style={styles.container}>
      <h3>🏆 Top Students</h3>

      {students.map((s, i) => (
        <div key={i} style={styles.item}>
          <span>{s.name}</span>
          <span>{s.score}%</span>
        </div>
      ))}
    </div>
  );
};

const styles = {
  container: {
    background: "#fff",
    padding: "20px",
    borderRadius: "15px",
    width: "250px",
  },
  item: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "10px",
  },
};

export default TopStudents;