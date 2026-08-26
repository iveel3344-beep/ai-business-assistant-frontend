import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function DocumentsPage({
  token,
  onUnauthorized,
  setError,
}) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [previewDocument, setPreviewDocument] =
    useState(null);

  const [previewLoading, setPreviewLoading] =
    useState(false);

  // =========================================================
  // LOAD DOCUMENTS
  // =========================================================

  async function loadDocuments() {
    if (!token) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/documents`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Could not load documents: ${response.status}`
        );
      }

      const data = await response.json();

      setDocuments(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      console.error(
        "Load documents error:",
        err
      );

      setError(
        err.message ||
          "Could not load documents."
      );
    } finally {
      setLoading(false);
    }
  }

  // =========================================================
  // LOAD DOCUMENTS WHEN PAGE OPENS
  // =========================================================

  useEffect(() => {
    loadDocuments();
  }, []);

  // =========================================================
  // SELECT FILE
  // =========================================================

  function handleFileChange(event) {
    const file =
      event.target.files?.[0] || null;

    setSelectedFile(file);
    setError("");
  }

  // =========================================================
  // UPLOAD DOCUMENT
  // =========================================================

  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedFile) {
      setError(
        "Please select a file first."
      );
      return;
    }

    if (
      selectedFile.size >
      10 * 1024 * 1024
    ) {
      setError(
        "File is too large. Maximum size is 10 MB."
      );
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData =
        new FormData();

      formData.append(
        "file",
        selectedFile
      );

      const response = await fetch(
        `${API_URL}/documents/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }

      let data = null;

      try {
        data =
          await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        if (
          data &&
          typeof data.detail === "string"
        ) {
          throw new Error(
            data.detail
          );
        }

        throw new Error(
          `Upload failed: ${response.status}`
        );
      }

      setSelectedFile(null);

      const fileInput =
        document.getElementById(
          "document-upload"
        );

      if (fileInput) {
        fileInput.value = "";
      }

      await loadDocuments();
    } catch (err) {
      console.error(
        "Upload error:",
        err
      );

      setError(
        err.message ||
          "Could not upload document."
      );
    } finally {
      setUploading(false);
    }
  }

  // =========================================================
  // PREVIEW DOCUMENT
  // =========================================================

  async function handlePreview(
    documentId
  ) {
    setPreviewLoading(true);
    setPreviewDocument(null);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/documents/${documentId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }

      let data = null;

      try {
        data =
          await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        if (
          data &&
          typeof data.detail === "string"
        ) {
          throw new Error(
            data.detail
          );
        }

        throw new Error(
          `Could not load document: ${response.status}`
        );
      }

      setPreviewDocument(data);
    } catch (err) {
      console.error(
        "Preview error:",
        err
      );

      setError(
        err.message ||
          "Could not load document preview."
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  // =========================================================
  // CLOSE PREVIEW
  // =========================================================

  function closePreview() {
    setPreviewDocument(null);
    setPreviewLoading(false);
  }

  // =========================================================
  // DELETE DOCUMENT
  // =========================================================

  async function handleDelete(
    documentId
  ) {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this document?"
      );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/documents/${documentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Could not delete document: ${response.status}`
        );
      }

      if (
        previewDocument?.id ===
        documentId
      ) {
        closePreview();
      }

      await loadDocuments();
    } catch (err) {
      console.error(
        "Delete error:",
        err
      );

      setError(
        err.message ||
          "Could not delete document."
      );
    }
  }

  // =========================================================
  // GET DOCUMENT NAME
  // =========================================================

  function getDocumentName(
    document
  ) {
    return (
      document.filename ||
      document.file_name ||
      document.name ||
      `Document ${document.id}`
    );
  }

  // =========================================================
  // GET DOCUMENT TEXT
  // =========================================================

  function getDocumentText(
    document
  ) {
    if (!document) {
      return "";
    }

    return (
      document.extracted_text ||
      document.content ||
      document.text ||
      ""
    );
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="products-page">

      {/* ============================================= */}
      {/* UPLOAD */}
      {/* ============================================= */}

      <div className="panel">
        <h2>
          Upload Document
        </h2>

        <p className="helper-text">
          Upload business information
          that your AI assistant can use
          when answering customers.
        </p>

        <form
          className="document-upload-form"
          onSubmit={handleUpload}
        >
          <input
            id="document-upload"
            type="file"
            accept=".txt,text/plain"
            onChange={
              handleFileChange
            }
          />

          <button
            type="submit"
            className="login-button"
            disabled={
              uploading ||
              !selectedFile
            }
          >
            {uploading
              ? "Uploading..."
              : "Upload Document"}
          </button>
        </form>

        {selectedFile && (
          <p className="helper-text">
            Selected:{" "}
            <strong>
              {selectedFile.name}
            </strong>
          </p>
        )}

        <p className="helper-text">
          TXT files only for now.
          Maximum size: 10 MB.
        </p>
      </div>

      {/* ============================================= */}
      {/* DOCUMENT LIST */}
      {/* ============================================= */}

      <div className="panel">
        <div className="document-header">
          <h2>
            Documents
          </h2>

          <button
            type="button"
            className="edit-button"
            onClick={
              loadDocuments
            }
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p>
            Loading documents...
          </p>
        ) : documents.length ===
          0 ? (
          <p>
            No documents uploaded yet.
          </p>
        ) : (
          <div className="product-list">

            {documents.map(
              (item) => {
                const text =
                  getDocumentText(
                    item
                  );

                return (
                  <div
                    className="product-row"
                    key={item.id}
                  >
                    <div>
                      <h3>
                        {getDocumentName(
                          item
                        )}
                      </h3>

                      <p>
                        {text
                          ? `${text.slice(
                              0,
                              180
                            )}${
                              text.length >
                              180
                                ? "..."
                                : ""
                            }`
                          : "Click Preview to view this document."}
                      </p>

                      {item.created_at && (
                        <span>
                          Uploaded:{" "}
                          {new Date(
                            item.created_at
                          ).toLocaleString()}
                        </span>
                      )}
                    </div>

                    <div className="product-meta">

                      <button
                        type="button"
                        className="edit-button"
                        onClick={() =>
                          handlePreview(
                            item.id
                          )
                        }
                      >
                        Preview
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() =>
                          handleDelete(
                            item.id
                          )
                        }
                      >
                        Delete
                      </button>

                    </div>
                  </div>
                );
              }
            )}

          </div>
        )}
      </div>

      {/* ============================================= */}
      {/* PREVIEW LOADING */}
      {/* ============================================= */}

      {previewLoading && (
        <div className="panel">
          <h2>
            Document Preview
          </h2>

          <p>
            Loading preview...
          </p>
        </div>
      )}

      {/* ============================================= */}
      {/* DOCUMENT PREVIEW */}
      {/* ============================================= */}

      {previewDocument &&
        !previewLoading && (
          <div className="panel">

            <div className="document-header">

              <div>
                <h2>
                  Document Preview
                </h2>

                <p className="helper-text">
                  {getDocumentName(
                    previewDocument
                  )}
                </p>
              </div>

              <button
                type="button"
                className="cancel-button"
                onClick={
                  closePreview
                }
              >
                Close
              </button>

            </div>

            <div className="document-info">

              <div>
                <strong>
                  Document ID
                </strong>

                <p>
                  {previewDocument.id}
                </p>
              </div>

              {previewDocument.created_at && (
                <div>
                  <strong>
                    Uploaded
                  </strong>

                  <p>
                    {new Date(
                      previewDocument.created_at
                    ).toLocaleString()}
                  </p>
                </div>
              )}

            </div>

            <pre className="document-preview">
              {getDocumentText(
                previewDocument
              ) ||
                "No extracted text is available for this document."}
            </pre>

          </div>
        )}
    </div>
  );
}

export default DocumentsPage;