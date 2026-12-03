
import { useState, useEffect, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faFolder,
  faComments,
  faCircleInfo,
  faFilePdf,
  faUpload,
  faPaperPlane
} from "@fortawesome/free-solid-svg-icons";

import "./App.css";

const API_URL = "http://localhost:8083";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  // Upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  // Document states
  const [documents, setDocuments] = useState([]);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [documentError, setDocumentError] = useState("");
  const [selectedDocumentId, setSelectedDocumentId] = useState("");

  // AI states
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [summary, setSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const navigation = [
    { name: "Dashboard", icon: faHouse },
    { name: "My Documents", icon: faFolder },
    { name: "AI Assistant", icon: faComments },
    { name: "About", icon: faCircleInfo }
  ];

  // Fetch uploaded documents from backend
  const fetchDocuments = useCallback(async () => {
    try {
      setLoadingDocuments(true);
      setDocumentError("");

      const response = await fetch(`${API_URL}/api/documents`);

      if (!response.ok) {
        throw new Error("Unable to load documents.");
      }

      const data = await response.json();

      setDocuments(data);

      // Keep the selected document if it still exists
      setSelectedDocumentId((currentId) => {
        const exists = data.some(
          (document) => String(document.id) === String(currentId)
        );

        if (exists) return currentId;

        return data.length > 0 ? String(data[0].id) : "";
      });
    } catch (error) {
      setDocumentError(error.message);
    } finally {
      setLoadingDocuments(false);
    }
  }, []);

  // Load documents whenever the user opens these pages
  useEffect(() => {
    if (
      activePage === "My Documents" ||
      activePage === "AI Assistant"
    ) {
      fetchDocuments();
    }
  }, [activePage, fetchDocuments]);

  // Validate selected PDF
  const handleFileChange = (event) => {
    const file = event.target.files[0];

    setUploadMessage("");

    if (!file) return;

    if (file.type !== "application/pdf") {
      setSelectedFile(null);
      setUploadMessage("Please select a valid PDF file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedFile(null);
      setUploadMessage("File size must be less than 10 MB.");
      return;
    }

    setSelectedFile(file);
  };

  // Upload PDF
  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadMessage("Please choose a PDF file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setUploading(true);
      setUploadMessage("");

      const response = await fetch(
        `${API_URL}/api/documents/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result || "Upload failed.");
      }

      setUploadMessage("PDF uploaded successfully!");
      setSelectedFile(null);

      // Refresh the document list after upload
      await fetchDocuments();

    } catch (error) {
      setUploadMessage(
        error.message || "Something went wrong while uploading."
      );
    } finally {
      setUploading(false);
    }
  };

  // Ask a question about the selected PDF
  const handleAskQuestion = async () => {
    if (!selectedDocumentId) {
      setAiError("Please select a document first.");
      return;
    }

    if (!question.trim()) {
      setAiError("Please enter a question.");
      return;
    }

    try {
      setAiLoading(true);
      setAiError("");
      setAnswer("");
      setSummary("");

      const response = await fetch(
        `${API_URL}/api/ai/ask/${selectedDocumentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            question: question
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to get an answer.");
      }

      setAnswer(result.answer);

    } catch (error) {
      setAiError(error.message || "Something went wrong.");
    } finally {
      setAiLoading(false);
    }
  };

  // Generate a summary of the selected PDF
  const handleSummarize = async () => {
    if (!selectedDocumentId) {
      setAiError("Please select a document first.");
      return;
    }

    try {
      setAiLoading(true);
      setAiError("");
      setAnswer("");
      setSummary("");

      const response = await fetch(
        `${API_URL}/api/ai/summary/${selectedDocumentId}`,
        {
          method: "POST"
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to generate summary.");
      }

      setSummary(result.summary);

    } catch (error) {
      setAiError(error.message || "Something went wrong.");
    } finally {
      setAiLoading(false);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString();
  };

  const renderPage = () => {
    switch (activePage) {
      case "My Documents":
        return (
          <div className="page">
            <h1>My Documents</h1>
            <p className="page-description">
              View your uploaded PDF documents.
            </p>

            <div className="content-section">
              <div className="section-heading-row">
                <h2>Uploaded Documents</h2>

                <button
                  className="refresh-button"
                  onClick={fetchDocuments}
                  disabled={loadingDocuments}
                >
                  {loadingDocuments ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {loadingDocuments && (
                <p className="status-message">
                  Loading your documents...
                </p>
              )}

              {documentError && (
                <p className="error-message">{documentError}</p>
              )}

              {!loadingDocuments &&
                !documentError &&
                documents.length === 0 && (
                  <div className="empty-message">
                    <FontAwesomeIcon icon={faFolder} />
                    <p>No documents uploaded yet.</p>
                    <button onClick={() => setActivePage("Dashboard")}>
                      Upload a document
                    </button>
                  </div>
                )}

              {documents.length > 0 && (
                <div className="document-list">
                  {documents.map((document) => (
                    <div className="document-card" key={document.id}>
                      <div className="document-details">
                        <FontAwesomeIcon
                          icon={faFilePdf}
                          className="document-icon"
                        />

                        <div>
                          <h3>{document.fileName}</h3>
                          <p>
                            Uploaded: {formatDate(document.uploadedAt)}
                          </p>
                        </div>
                      </div>

                      <button
                        className="document-action"
                        onClick={() => {
                          setSelectedDocumentId(String(document.id));
                          setQuestion("");
                          setAnswer("");
                          setSummary("");
                          setAiError("");
                          setActivePage("AI Assistant");
                        }}
                      >
                        Ask AI
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case "AI Assistant":
        return (
          <div className="page">
            <h1>AI Assistant</h1>
            <p className="page-description">
              Ask questions and understand your PDF documents.
            </p>

            <div className="content-section assistant-section">
              <h2>Select a Document</h2>

              {loadingDocuments && (
                <p className="status-message">
                  Loading documents...
                </p>
              )}

              {!loadingDocuments && documents.length === 0 && (
                <div className="empty-message">
                  <FontAwesomeIcon icon={faFolder} />
                  <p>Upload a PDF before starting a conversation.</p>
                  <button onClick={() => setActivePage("Dashboard")}>
                    Upload a document
                  </button>
                </div>
              )}

              {documents.length > 0 && (
                <>
                  <select
                    className="document-select"
                    value={selectedDocumentId}
                    onChange={(event) => {
                      setSelectedDocumentId(event.target.value);
                      setAnswer("");
                      setSummary("");
                      setAiError("");
                    }}
                  >
                    {documents.map((document) => (
                      <option
                        key={document.id}
                        value={String(document.id)}
                      >
                        {document.fileName}
                      </option>
                    ))}
                  </select>

                  <button
                    className="summary-button"
                    onClick={handleSummarize}
                    disabled={aiLoading || !selectedDocumentId}
                  >
                    {aiLoading ? "Please wait..." : "Generate Summary"}
                  </button>

                  <h2 className="question-heading">
                    Ask a Question
                  </h2>

                  <div className="chat-input">
                    <input
                      type="text"
                      placeholder="Ask something about your PDF..."
                      value={question}
                      onChange={(event) => setQuestion(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !aiLoading) {
                          handleAskQuestion();
                        }
                      }}
                    />

                    <button
                      onClick={handleAskQuestion}
                      disabled={aiLoading}
                      aria-label="Send question"
                    >
                      <FontAwesomeIcon icon={faPaperPlane} />
                    </button>
                  </div>

                  {aiLoading && (
                    <p className="status-message">
                      AI is processing your request...
                    </p>
                  )}

                  {aiError && (
                    <p className="error-message">{aiError}</p>
                  )}

                  {answer && (
                    <div className="ai-result">
                      <h3>AI Answer</h3>
                      <p>{answer}</p>
                    </div>
                  )}

                  {summary && (
                    <div className="ai-result">
                      <h3>Document Summary</h3>
                      <p>{summary}</p>
                    </div>
                  )}

                  <p className="input-note">
                    Answers are generated based on the selected document.
                  </p>
                </>
              )}
            </div>
          </div>
        );

      case "About":
        return (
          <div className="page">
            <h1>About DocuMind</h1>
            <p className="page-description">
              A simple application for understanding PDF documents.
            </p>

            <div className="content-section about-section">
              <h2>What is DocuMind?</h2>
              <p>
                DocuMind is an AI-powered PDF document assistant.
                It allows users to upload PDF files, generate summaries,
                and ask questions based on the document content.
              </p>

              <h2>Technologies Used</h2>
              <ul>
                <li>Java and Spring Boot</li>
                <li>React</li>
                <li>MySQL</li>
                <li>Apache PDFBox</li>
                <li>Groq API</li>
              </ul>
            </div>
          </div>
        );

      default:
        return (
          <div className="page">
            <h1>Dashboard</h1>
            <p className="page-description">
              Welcome to DocuMind. Upload a PDF to get started.
            </p>

            <div className="content-section upload-section">
              <h2>Upload a PDF Document</h2>

              <p className="section-description">
                Select a PDF file from your computer.
              </p>

              <label className="upload-button">
                <FontAwesomeIcon icon={faUpload} />
                Choose PDF
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                />
              </label>

              {selectedFile && (
                <div className="selected-file">
                  <FontAwesomeIcon icon={faFilePdf} />
                  <span>{selectedFile.name}</span>
                </div>
              )}

              {selectedFile && (
                <button
                  className="upload-submit"
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  {uploading ? "Uploading..." : "Upload Document"}
                </button>
              )}

              {uploadMessage && (
                <p className="upload-message" role="status">
                  {uploadMessage}
                </p>
              )}

              <p className="file-info">
                Supported format: PDF | Maximum size: 10 MB
              </p>
            </div>

            <div className="content-section getting-started">
              <h2>What can you do with DocuMind?</h2>
              <ul>
                <li>Upload and store PDF documents.</li>
                <li>Generate summaries using AI.</li>
                <li>Ask questions about document content.</li>
              </ul>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <FontAwesomeIcon icon={faFilePdf} />
          <span>DocuMind</span>
        </div>

        <p className="menu-heading">MENU</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <FontAwesomeIcon icon={item.icon} />
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>DocuMind</p>
          <span>PDF Document Assistant</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <span>{activePage}</span>
          <span className="user-label">My Workspace</span>
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
