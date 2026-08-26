import { useEffect, useState } from "react";
import PublicChatWidget from "./PublicChatWidget.jsx";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function PublicDemo() {
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function getBusinessId() {
    const params = new URLSearchParams(
      window.location.search
    );

    const value = params.get("business_id");

    if (!value) {
      return 1;
    }

    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed <= 0) {
      return 1;
    }

    return parsed;
  }

  const [businessId] = useState(getBusinessId);

  async function loadBusiness() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/public/business/${businessId}`
      );

      let data = null;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "Could not load business."
        );
      }

      setBusiness(data);
    } catch (err) {
      console.error(
        "Public demo business error:",
        err
      );

      setError(
        err.message ||
          "Could not load this business."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBusiness();
  }, [businessId]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          padding: "60px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <h1>Loading business...</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          padding: "60px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <h1>Business unavailable</h1>

        <p>{error}</p>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f5f5",
        padding: "60px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <h1>
          {business?.business_name || "Business"}
        </h1>

        <p>
          Welcome to{" "}
          {business?.business_name || "our business"}.
        </p>

        {business?.industry && (
          <p>
            Industry: {business.industry}
          </p>
        )}

        <h2>Need help?</h2>

        <p>
          Click the Chat button in the bottom-right
          corner to talk with our AI assistant.
        </p>
      </div>

      <PublicChatWidget />
    </div>
  );
}

export default PublicDemo;