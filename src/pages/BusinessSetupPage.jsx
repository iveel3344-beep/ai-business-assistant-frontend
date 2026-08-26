import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function BusinessSetupPage({
  token,
  onCompleted,
  onUnauthorized,
}) {
  const [form, setForm] = useState({
    business_name: "",
    industry: "",
    description: "",
    preferred_language: "en",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/business`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            business_name:
              form.business_name.trim(),
            industry:
              form.industry.trim(),
            description:
              form.description.trim() || null,
            preferred_language:
              form.preferred_language,
          }),
        }
      );

      if (response.status === 401) {
        onUnauthorized?.("business-setup");
        return;
      }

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
            : "Could not create business."
        );
      }

      onCompleted?.(data);
    } catch (err) {
      setError(
        err.message ||
          "Could not create business."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          AI Business Assistant
        </div>

        <h1>Create Your Business</h1>

        <p className="login-subtitle">
          Set up your business profile to continue.
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Business Name</label>

          <input
            name="business_name"
            value={form.business_name}
            onChange={handleChange}
            placeholder="Example: jojo Furniture"
            minLength={2}
            required
          />

          <label>Industry</label>

          <input
            name="industry"
            value={form.industry}
            onChange={handleChange}
            placeholder="Furniture"
            minLength={2}
            required
          />

          <label>Description</label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your business"
            rows={4}
          />

          <label>Preferred Language</label>

          <select
            name="preferred_language"
            value={form.preferred_language}
            onChange={handleChange}
          >
            <option value="en">
              English
            </option>

            <option value="mn">
              Mongolian
            </option>

            <option value="zh">
              Chinese
            </option>
          </select>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? "Creating Business..."
              : "Create Business"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BusinessSetupPage;