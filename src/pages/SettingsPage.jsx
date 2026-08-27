import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";

  const APP_URL =
  import.meta.env.VITE_APP_URL ||
  window.location.origin;

function SettingsPage({
  token,
  onUnauthorized,
}) {
  // =========================================================
  // STATE
  // =========================================================

  const [businessId, setBusinessId] = useState(null);

  const [form, setForm] = useState({
    business_name: "",
    industry: "",
    description: "",
    preferred_language: "en",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // WIDGET INFORMATION
  // =========================================================

 const widgetUrl = businessId
  ? `${APP_URL}/public?business_id=${businessId}`
  : "";

  const embedCode = businessId
    ? `<iframe
  src="${widgetUrl}"
  width="400"
  height="600"
  style="border:none;border-radius:16px;"
  title="AI Business Assistant">
</iframe>`
    : "";

  // =========================================================
  // LOAD BUSINESS
  // =========================================================

  async function loadBusiness() {
    if (!token) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/business/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        if (onUnauthorized) {
          onUnauthorized("settings-business");
        }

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
            : `Could not load business: ${response.status}`
        );
      }

      setBusinessId(data.id);

      setForm({
        business_name: data.business_name || "",
        industry: data.industry || "",
        description: data.description || "",
        preferred_language:
          data.preferred_language || "en",
      });
    } catch (err) {
      console.error(
        "Settings load error:",
        err
      );

      setError(
        err.message ||
          "Could not load business settings."
      );
    } finally {
      setLoading(false);
    }
  }

  // =========================================================
  // LOAD ON PAGE OPEN
  // =========================================================

  useEffect(() => {
    loadBusiness();
  }, [token]);

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setSuccess("");
  }

  // =========================================================
  // SAVE BUSINESS
  // =========================================================

  async function handleSave(event) {
    event.preventDefault();

    if (!token) {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/business/me`,
        {
          method: "PUT",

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
        if (onUnauthorized) {
          onUnauthorized(
            "settings-business-save"
          );
        }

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
            : `Could not save business: ${response.status}`
        );
      }

      setBusinessId(data.id);

      setForm({
        business_name: data.business_name || "",
        industry: data.industry || "",
        description: data.description || "",
        preferred_language:
          data.preferred_language || "en",
      });

      setSuccess(
        "Business settings saved successfully."
      );
    } catch (err) {
      console.error(
        "Settings save error:",
        err
      );

      setError(
        err.message ||
          "Could not save business settings."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================================
  // COPY WIDGET URL
  // =========================================================

  async function copyWidgetUrl() {
    if (!widgetUrl) {
      setError(
        "Business information has not loaded yet."
      );

      return;
    }

    try {
      await navigator.clipboard.writeText(
        widgetUrl
      );

      setError("");

      setSuccess(
        "Widget URL copied to clipboard."
      );
    } catch {
      setError(
        "Could not copy widget URL."
      );
    }
  }

  // =========================================================
  // COPY EMBED CODE
  // =========================================================

  async function copyEmbedCode() {
    if (!embedCode) {
      setError(
        "Business information has not loaded yet."
      );

      return;
    }

    try {
      await navigator.clipboard.writeText(
        embedCode
      );

      setError("");

      setSuccess(
        "Embed code copied to clipboard."
      );
    } catch {
      setError(
        "Could not copy embed code."
      );
    }
  }

  // =========================================================
  // PREVIEW WIDGET
  // =========================================================

  function previewWidget() {
    if (!widgetUrl) {
      setError(
        "Business information has not loaded yet."
      );

      return;
    }

    window.open(
      widgetUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="panel">
        <h2>Settings</h2>

        <p>Loading business settings...</p>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="settings-page">

      {/* BUSINESS SETTINGS */}

      <div className="panel">
        <h2>Business Settings</h2>

        <p>
          Manage the information used by your
          AI Business Assistant.
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              marginTop: "12px",
              marginBottom: "12px",
              padding: "12px",
              borderRadius: "8px",
              background: "#ecfdf5",
              color: "#065f46",
            }}
          >
            {success}
          </div>
        )}

        <form
          onSubmit={handleSave}
          style={{
            marginTop: "20px",
          }}
        >
          <div className="settings-field">
            <label htmlFor="business_name">
              Business Name
            </label>

            <input
              id="business_name"
              name="business_name"
              type="text"
              value={form.business_name}
              onChange={handleChange}
              minLength={2}
              maxLength={150}
              required
            />
          </div>

          <div
            className="settings-field"
            style={{ marginTop: "16px" }}
          >
            <label htmlFor="industry">
              Industry
            </label>

            <input
              id="industry"
              name="industry"
              type="text"
              value={form.industry}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div
            className="settings-field"
            style={{ marginTop: "16px" }}
          >
            <label htmlFor="description">
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={5}
              placeholder="Describe your business..."
            />
          </div>

          <div
            className="settings-field"
            style={{ marginTop: "16px" }}
          >
            <label htmlFor="preferred_language">
              Preferred Language
            </label>

            <select
              id="preferred_language"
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
            </select>
          </div>

          <div
            className="settings-actions"
            style={{ marginTop: "20px" }}
          >
            <button
              type="submit"
              className="login-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : "Save Settings"}
            </button>
          </div>
        </form>
      </div>

      {/* WEBSITE WIDGET */}

      <div
        className="panel"
        style={{ marginTop: "24px" }}
      >
        <h2>Website Widget</h2>

        <p>
          Add your AI assistant to your website.
          This widget is automatically connected
          to your business account.
        </p>

        <div
          className="settings-field"
          style={{ marginTop: "20px" }}
        >
          <label>Business ID</label>

          <input
            type="text"
            value={businessId || ""}
            readOnly
          />
        </div>

        <div
          className="settings-field"
          style={{ marginTop: "16px" }}
        >
          <label>Widget URL</label>

          <input
            type="text"
            value={widgetUrl}
            readOnly
          />
        </div>

        <div
          className="settings-actions"
          style={{
            marginTop: "10px",
          }}
        >
          <button
            type="button"
            className="edit-button"
            onClick={copyWidgetUrl}
            disabled={!businessId}
          >
            Copy Widget URL
          </button>
        </div>

        <div
          className="settings-field"
          style={{ marginTop: "20px" }}
        >
          <label>Embed Code</label>

          <textarea
            value={embedCode}
            readOnly
            rows={8}
            style={{
              width: "100%",
              fontFamily: "monospace",
            }}
          />
        </div>

        <div
          className="settings-actions"
          style={{
            marginTop: "16px",
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="login-button"
            onClick={copyEmbedCode}
            disabled={!businessId}
          >
            Copy Embed Code
          </button>

          <button
            type="button"
            className="edit-button"
            onClick={previewWidget}
            disabled={!businessId}
          >
            Preview Widget
          </button>
        </div>
      </div>

    </div>
  );
}

export default SettingsPage;