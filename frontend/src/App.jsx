import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [message, setMessage] = useState("");
  const [operationTime, setOperationTime] = useState(null);

  const API_URL = "http://localhost:5000";

  const loadDocuments = async () => {
    const response = await axios.get(`${API_URL}/documents`);
    setDocuments(response.data);
  };

  const loadStatistics = async () => {
    const response = await axios.get(`${API_URL}/statistics`);
    setStatistics(response.data);
  };

  useEffect(() => {
    loadDocuments();
    loadStatistics();
  }, []);

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please choose a PDF or DOCX file first.");
      return;
    }

    const formData = new FormData();
    formData.append("document", file);

    try {
      const response = await axios.post(`${API_URL}/upload`, formData);
      setMessage(response.data.message);
      setFile(null);
      loadDocuments();
      loadStatistics();
    } catch (error) {
      setMessage(error.response?.data?.message || "Upload failed.");
    }
  };

  const handleSort = async () => {
    const response = await axios.get(`${API_URL}/sort`);
    setDocuments(response.data.documents);
    setOperationTime(`Sorting time: ${response.data.time} ms`);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setMessage("Please enter search text.");
      return;
    }

    const response = await axios.get(`${API_URL}/search?q=${searchQuery}`);
    setSearchResults(response.data.results);
    setOperationTime(`Search time: ${response.data.time} ms`);
  };

  const handleClassify = async () => {
    const response = await axios.get(`${API_URL}/classify`);
    setDocuments(response.data.documents);
    setOperationTime(`Classification time: ${response.data.time} ms`);
  };

  return (
    <div className="container">
      <h1>Cloud-Based Document Analytics Service</h1>

      <p className="description">
        Upload PDF and Word documents, search inside them, sort them by extracted title,
        classify them, and display useful statistics.
      </p>

      <section className="card">
        <h2>Upload Document</h2>
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button onClick={handleUpload}>Upload</button>
        {message && <p className="message">{message}</p>}
      </section>

      <section className="card">
        <h2>Operations</h2>

        <div className="actions">
          <button onClick={handleSort}>Sort by Title</button>
          <button onClick={handleClassify}>Classify Documents</button>
        </div>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button onClick={handleSearch}>Search</button>
        </div>

        {operationTime && <p className="time">{operationTime}</p>}
      </section>

      <section className="card">
        <h2>Statistics</h2>
        {statistics ? (
          <div>
            <p>Number of documents: {statistics.numberOfDocuments}</p>
            <p>Total size: {statistics.totalSizeInKB} KB</p>
          </div>
        ) : (
          <p>No statistics available.</p>
        )}
      </section>

      <section className="card">
        <h2>Stored Documents</h2>

        {documents.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>File Name</th>
                <th>Type</th>
                <th>Size</th>
                <th>Category</th>
                <th>Processing Time</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.title}</td>
                  <td>{doc.fileName}</td>
                  <td>{doc.type}</td>
                  <td>{(doc.size / 1024).toFixed(2)} KB</td>
                  <td>{doc.category}</td>
                  <td>{doc.processingTime} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h2>Search Results</h2>

        {searchResults.length === 0 ? (
          <p>No search results yet.</p>
        ) : (
          searchResults.map((doc) => (
            <div className="result" key={doc.id}>
              <h3>{doc.title}</h3>
              <p>
                <strong>File:</strong> {doc.fileName}
              </p>
              <p>
                <strong>Category:</strong> {doc.category}
              </p>
              <div
                className="highlight-box"
                dangerouslySetInnerHTML={{ __html: doc.highlightedText }}
              />
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default App;