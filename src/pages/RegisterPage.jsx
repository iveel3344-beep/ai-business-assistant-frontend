import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function RegisterPage({
  onRegistered,
  onBackToLogin,
}) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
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

  async function handleRegister(event) {
    event.preventDefault();

    setError("");

    if (form.password.length < 8) {
      setError(
        "Password must be at least 8 characters."
      );
      return;
    }

    if (
      form.password !==
      form.confirm_password
    ) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            password: form.password,
          }),
        }
      );

      let data = null;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        if (
          data &&
          typeof data.detail === "string"
        ) {
          throw new Error(data.detail);
        }

        if (
          data &&
          Array.isArray(data.detail)
        ) {
          const messages =
            data.detail.map(
              (item) =>
                item.msg ||
                "Validation error"
            );

          throw new Error(
            messages.join(", ")
          );
        }

        throw new Error(
          `Registration failed: ${response.status}`
        );
      }

      if (onRegistered) {
        onRegistered({
          email: form.email.trim(),
          password: form.password,
          user: data,
        });
      }
    } catch (err) {
      console.error(
        "Registration error:",
        err
      );

      setError(
        err.message ||
          "Could not create account."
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

        <h1>Create Account</h1>

        <p className="login-subtitle">
          Create your business owner account.
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>

          <label htmlFor="full_name">
            Full Name
          </label>

          <input
            id="full_name"
            name="full_name"
            type="text"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Your name"
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="register_email">
            Email
          </label>

          <input
            id="register_email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="register_password">
            Password
          </label>

          <input
            id="register_password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            minLength={8}
            maxLength={100}
            required
          />

          <label htmlFor="confirm_password">
            Confirm Password
          </label>

          <input
            id="confirm_password"
            name="confirm_password"
            type="password"
            value={form.confirm_password}
            onChange={handleChange}
            placeholder="Repeat your password"
            minLength={8}
            required
          />

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>

        <button
          type="button"
          className="cancel-button"
          onClick={onBackToLogin}
          style={{
            width: "100%",
            marginTop: "12px",
          }}
        >
          Back to Login
        </button>

      </div>

    </div>
  );
}

export default RegisterPage;