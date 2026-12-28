
import { useState } from "react";
import "./App.css";

function App() {
  const [paper, setPaper] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function getHistory() {
    setError("");
    setData(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/history/${encodeURIComponent(paper)}`
      );

      if (!response.ok) throw new Error("Could not fetch history");

      const result = await response.json();
      setData(result);

      if (result.currentStatus === "Not found") {
        setError("Paper not found");
      }
    } catch (err) {
      setError("Cannot connect to backend. Check whether server.js is running.");
    }
  }

  return (
    <div className="container">
      <h1>Question Paper Approval System</h1>

      <div className="search">
        <input
          value={paper}
          onChange={(e) => setPaper(e.target.value)}
          placeholder="Enter Paper ID"
        />
        <button onClick={getHistory} disabled={!paper.trim()}>
          View History
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {data && (
        <div className="result">
          <h2>Paper: {data.paper}</h2>
          <h3>Current Status: {data.currentStatus}</h3>

          <h3>Approval History</h3>

          {data.history.length === 0 ? (
            <p>No history available.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Sequence</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map((event) => (
                  <tr key={event.seq}>
                    <td>{event.seq}</td>
                    <td>{event.user}</td>
                    <td>{event.action}</td>
                    <td>{event.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
