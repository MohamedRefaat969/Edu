const StudentsTable = () => {
  return (
    <div style={styles.container}>
      <h3>Students</h3>

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Subject</th>
            <th>Grade</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>Ahmed</td>
            <td>Math</td>
            <td style={{ color: "green" }}>95</td>
          </tr>
          <tr>
            <td>Salma</td>
            <td>Physics</td>
            <td style={{ color: "orange" }}>88</td>
          </tr>
          <tr>
            <td>Omar</td>
            <td>Chemistry</td>
            <td style={{ color: "green" }}>92</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

const styles = {
  container: {
    background: "#fff",
    padding: "20px",
    borderRadius: "15px",
    flex: 1,
  },
  table: {
    width: "100%",
    marginTop: "10px",
  },
};

export default StudentsTable;