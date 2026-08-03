const Stats = () => {
  const data = [
    { title: "Students", value: "120" },
    { title: "Classes", value: "8" },
    { title: "Assignments", value: "15" },
    { title: "Avg Score", value: "85%" },
  ];

  return (
    <div style={styles.container}>
      {data.map((item, i) => (
        <div key={i} style={styles.card}>
          <p>{item.title}</p>
          <h2>{item.value}</h2>
        </div>
      ))}
    </div>
  );
};

const styles = {
  container: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))",
    gap: "20px",
    padding: "20px",
  },
  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "15px",
    boxShadow: "0 10px 20px rgba(0,0,0,0.08)",
  },
};

export default Stats;