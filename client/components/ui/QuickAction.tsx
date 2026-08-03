const QuickActions = () => {
  return (
    <div style={styles.container}>
      <button style={styles.btn}>📤 Upload Book</button>
      <button style={styles.btn}>➕ Add Student</button>
      <button style={styles.btn}>📝 Assignment</button>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    gap: "10px",
    marginTop: "20px",
  },
  btn: {
    padding: "12px",
    borderRadius: "10px",
    border: "none",
    background: "#667eea",
    color: "#fff",
    cursor: "pointer",
  },
};

export default QuickActions;