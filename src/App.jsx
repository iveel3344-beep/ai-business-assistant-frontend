import { useEffect, useState } from "react";
import "./App.css";
import KnowledgePage from "./pages/KnowledgePage";
import DocumentsPage from "./pages/DocumentsPage";
import ChatPage from "./pages/ChatPage";
import SettingsPage from "./pages/SettingsPage";
import RegisterPage from "./pages/RegisterPage";
import BusinessSetupPage from "./pages/BusinessSetupPage";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function App() {
  // =========================================================
  // AUTH + GENERAL
  // =========================================================

  const [token, setToken] = useState(
    localStorage.getItem("access_token")
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [page, setPage] = useState("Dashboard");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [business, setBusiness] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [needsBusinessSetup, setNeedsBusinessSetup] =
  useState(false);
  // =========================================================
  // DASHBOARD
  // =========================================================

  const [stats, setStats] = useState({
    products: 0,
    leads: 0,
    appointments: 0,
    conversations: 0,
    documents: 0,
    knowledge_items: 0,
  });

  // =========================================================
  // PRODUCTS
  // =========================================================

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productSaving, setProductSaving] = useState(false);

  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
  });

  const [editingProductId, setEditingProductId] = useState(null);

  const [editProductForm, setEditProductForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
  });

  // =========================================================
  // LEADS
  // =========================================================

  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadSaving, setLeadSaving] = useState(false);

  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    phone: "",
    interest: "",
  });

  const [editingLeadId, setEditingLeadId] = useState(null);

  const [editLeadForm, setEditLeadForm] = useState({
    name: "",
    email: "",
    phone: "",
    interest: "",
    status: "new",
  });

  // =========================================================
  // APPOINTMENTS
  // =========================================================

  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] =
    useState(false);
  const [appointmentSaving, setAppointmentSaving] =
    useState(false);

  const [appointmentForm, setAppointmentForm] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    appointment_time: "",
    notes: "",
  });

  const [editingAppointmentId, setEditingAppointmentId] =
    useState(null);

  const [editAppointmentForm, setEditAppointmentForm] =
    useState({
      customer_name: "",
      customer_phone: "",
      customer_email: "",
      appointment_time: "",
      notes: "",
      status: "scheduled",
    });

  // =========================================================
  // AUTH HELPERS
  // =========================================================

  function handleUnauthorized(source = "unknown") {
  console.error(
    "UNAUTHORIZED triggered from:",
    source
  );

  localStorage.removeItem("access_token");

  setToken(null);
  setPage("Dashboard");

  setError(
    `Your session was rejected by: ${source}`
  );
}

  async function handleLogin(event) {
    event.preventDefault();

    setLoginLoading(true);
    setError("");

    try {
      const formData = new URLSearchParams();

      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(`${API_URL}/auth/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Login failed."
        );
      }

      if (!data.access_token) {
        throw new Error("No access token was returned.");
      }

      localStorage.setItem("access_token", data.access_token);

      setToken(data.access_token);
      setPassword("");
      setError("");
      setPage("Dashboard");
    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          "Could not connect to FastAPI. Make sure the backend is running."
        );
      } else {
        setError(err.message || "Login failed.");
      }
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("access_token");

    setToken(null);
    setNeedsBusinessSetup(false);
    setBusiness(null);
    setAuthMode("login");
    setEmail("");
    setPassword("");
    setPage("Dashboard");
    setError("");

    setProducts([]);
    setLeads([]);
    setAppointments([]);

    setEditingProductId(null);
    setEditingLeadId(null);
    setEditingAppointmentId(null);
  }

  async function handleRegistered({
  email,
  password,
}) {
  try {
    const formData = new URLSearchParams();

    formData.append("username", email);
    formData.append("password", password);

    const response = await fetch(
      `${API_URL}/auth/token`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : "Automatic login failed."
      );
    }

    localStorage.setItem(
      "access_token",
      data.access_token
    );

    setToken(data.access_token);
    setNeedsBusinessSetup(true);
    setAuthMode("login");
    setError("");
  } catch (err) {
    setError(
      err.message ||
        "Account created, but login failed."
    );

    setAuthMode("login");
  }
}

  // =========================================================
  // DASHBOARD
  // =========================================================

  async function loadDashboard() {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/dashboard/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleUnauthorized("dashboard/stats");
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Dashboard request failed: ${response.status}`
        );
      }

      const data = await response.json();

      setStats({
        products: data.products ?? 0,
        leads: data.leads ?? 0,
        appointments: data.appointments ?? 0,
        conversations: data.conversations ?? 0,
        documents: data.documents ?? 0,
        knowledge_items: data.knowledge_items ?? 0,
      });
    } catch (err) {
      setError(err.message || "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  async function loadBusinessProfile() {
  if (!token) {
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/business/me`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 401) {
      handleUnauthorized("business/me");
      return;
    }

    // No business exists for this user yet
    if (response.status === 404) {
      setBusiness(null);
      setNeedsBusinessSetup(true);
      setError("");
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
          : `Could not load business profile: ${response.status}`
      );
    }

    setBusiness(data);
    setNeedsBusinessSetup(false);
    setError("");
  } catch (err) {
    console.error(
      "Business profile error:",
      err
    );

    setError(
      err.message ||
        "Could not load business profile."
    );
  }
}

useEffect(() => {
  if (token) {
    loadBusinessProfile();
  }
}, [token]);

  // =========================================================
  // PRODUCTS
  // =========================================================

  async function loadProducts() {
    if (!token) return;

    setProductsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/products`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleUnauthorized("products");
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Could not load products: ${response.status}`
        );
      }

      const data = await response.json();

      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load products.");
    } finally {
      setProductsLoading(false);
    }
  }

  function handleProductInput(event) {
    const { name, value } = event.target;

    setProductForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleCreateProduct(event) {
    event.preventDefault();

    setProductSaving(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: productForm.name.trim(),
          description:
            productForm.description.trim() || null,
          price: Number(productForm.price),
          stock: Number(productForm.stock),
          category: productForm.category.trim() || null,
        }),
      });

      if (response.status === 401) {
        handleUnauthorized("products/create");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not create product."
        );
      }

      setProductForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
      });

      await loadProducts();
    } catch (err) {
      setError(err.message || "Could not create product.");
    } finally {
      setProductSaving(false);
    }
  }

  function startEditingProduct(product) {
    setEditingProductId(product.id);

    setEditProductForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      category: product.category || "",
    });
  }

  function handleEditProductInput(event) {
    const { name, value } = event.target;

    setEditProductForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleUpdateProduct(productId) {
    setProductSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/products/${productId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editProductForm.name.trim(),
            description:
              editProductForm.description.trim() || null,
            price: Number(editProductForm.price),
            stock: Number(editProductForm.stock),
            category:
              editProductForm.category.trim() || null,
          }),
        }
      );

      if (response.status === 401) {
        handleUnauthorized("products/update");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not update product."
        );
      }

      setEditingProductId(null);
      await loadProducts();
    } catch (err) {
      setError(err.message || "Could not update product.");
    } finally {
      setProductSaving(false);
    }
  }

  async function handleDeleteProduct(productId) {
    if (!window.confirm("Delete this product?")) return;

    try {
      const response = await fetch(
        `${API_URL}/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleUnauthorized("products/delete");
        return;
      }

      if (!response.ok) {
        throw new Error("Could not delete product.");
      }

      await loadProducts();
    } catch (err) {
      setError(err.message || "Could not delete product.");
    }
  }

  // =========================================================
  // LEADS
  // =========================================================

  async function loadLeads() {
    if (!token) return;

    setLeadsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/leads`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleUnauthorized("leads");
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Could not load leads: ${response.status}`
        );
      }

      const data = await response.json();

      setLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load leads.");
    } finally {
      setLeadsLoading(false);
    }
  }

  function handleLeadInput(event) {
    const { name, value } = event.target;

    setLeadForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleCreateLead(event) {
    event.preventDefault();

    setLeadSaving(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: leadForm.name.trim(),
          email: leadForm.email.trim() || null,
          phone: leadForm.phone.trim() || null,
          interest: leadForm.interest.trim() || null,
        }),
      });

      if (response.status === 401) {
        handleUnauthorized("leads/create");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not create lead."
        );
      }

      setLeadForm({
        name: "",
        email: "",
        phone: "",
        interest: "",
      });

      await loadLeads();
    } catch (err) {
      setError(err.message || "Could not create lead.");
    } finally {
      setLeadSaving(false);
    }
  }

  function startEditingLead(lead) {
    setEditingLeadId(lead.id);

    setEditLeadForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      interest: lead.interest || "",
      status: lead.status || "new",
    });
  }

  function handleEditLeadInput(event) {
    const { name, value } = event.target;

    setEditLeadForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleUpdateLead(leadId) {
    setLeadSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/leads/${leadId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editLeadForm.name.trim(),
            email: editLeadForm.email.trim() || null,
            phone: editLeadForm.phone.trim() || null,
            interest: editLeadForm.interest.trim() || null,
            status: editLeadForm.status,
          }),
        }
      );

      if (response.status === 401) {
        handleUnauthorized("leads/update");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not update lead."
        );
      }

      setEditingLeadId(null);
      await loadLeads();
    } catch (err) {
      setError(err.message || "Could not update lead.");
    } finally {
      setLeadSaving(false);
    }
  }

  async function handleDeleteLead(leadId) {
    if (!window.confirm("Delete this lead?")) return;

    try {
      const response = await fetch(
        `${API_URL}/leads/${leadId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleUnauthorized("leads/delete");
        return;
      }

      if (!response.ok) {
        throw new Error("Could not delete lead.");
      }

      await loadLeads();
    } catch (err) {
      setError(err.message || "Could not delete lead.");
    }
  }

  // =========================================================
  // APPOINTMENTS
  // =========================================================

  async function loadAppointments() {
    if (!token) return;

    setAppointmentsLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/appointments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleUnauthorized("appointments");
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Could not load appointments: ${response.status}`
        );
      }

      const data = await response.json();

      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Could not load appointments."
      );
    } finally {
      setAppointmentsLoading(false);
    }
  }

  function handleAppointmentInput(event) {
    const { name, value } = event.target;

    setAppointmentForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleCreateAppointment(event) {
    event.preventDefault();

    setAppointmentSaving(true);
    setError("");

    try {
      if (!appointmentForm.appointment_time) {
        throw new Error("Please choose an appointment time.");
      }

      const response = await fetch(
        `${API_URL}/appointments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            customer_name:
              appointmentForm.customer_name.trim(),
            customer_phone:
              appointmentForm.customer_phone.trim() || null,
            customer_email:
              appointmentForm.customer_email.trim() || null,
            appointment_time: new Date(
              appointmentForm.appointment_time
            ).toISOString(),
            notes: appointmentForm.notes.trim() || null,
          }),
        }
      );

      if (response.status === 401) {
        handleUnauthorized("appointments/create");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        if (
          data.detail &&
          typeof data.detail === "object" &&
          Array.isArray(data.detail.available_slots)
        ) {
          throw new Error(
            `That time is unavailable. Available slots: ${data.detail.available_slots.join(
              ", "
            )}`
          );
        }

        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not create appointment."
        );
      }

      setAppointmentForm({
        customer_name: "",
        customer_phone: "",
        customer_email: "",
        appointment_time: "",
        notes: "",
      });

      await loadAppointments();
    } catch (err) {
      setError(
        err.message || "Could not create appointment."
      );
    } finally {
      setAppointmentSaving(false);
    }
  }

  function startEditingAppointment(appointment) {
    setEditingAppointmentId(appointment.id);

    let appointmentTime = "";

    if (appointment.appointment_time) {
      const date = new Date(appointment.appointment_time);

      if (!Number.isNaN(date.getTime())) {
        const offset = date.getTimezoneOffset() * 60000;

        appointmentTime = new Date(
          date.getTime() - offset
        )
          .toISOString()
          .slice(0, 16);
      }
    }

    setEditAppointmentForm({
      customer_name: appointment.customer_name || "",
      customer_phone: appointment.customer_phone || "",
      customer_email: appointment.customer_email || "",
      appointment_time: appointmentTime,
      notes: appointment.notes || "",
      status: appointment.status || "scheduled",
    });
  }

  function handleEditAppointmentInput(event) {
    const { name, value } = event.target;

    setEditAppointmentForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleUpdateAppointment(appointmentId) {
    setAppointmentSaving(true);
    setError("");

    try {
      if (!editAppointmentForm.appointment_time) {
        throw new Error("Please choose an appointment time.");
      }

      const response = await fetch(
        `${API_URL}/appointments/${appointmentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            customer_name:
              editAppointmentForm.customer_name.trim(),
            customer_phone:
              editAppointmentForm.customer_phone.trim() ||
              null,
            customer_email:
              editAppointmentForm.customer_email.trim() ||
              null,
            appointment_time: new Date(
              editAppointmentForm.appointment_time
            ).toISOString(),
            notes:
              editAppointmentForm.notes.trim() || null,
            status: editAppointmentForm.status,
          }),
        }
      );

      if (response.status === 401) {
        handleUnauthorized("appointments/update");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not update appointment."
        );
      }

      setEditingAppointmentId(null);

      await loadAppointments();
    } catch (err) {
      setError(
        err.message || "Could not update appointment."
      );
    } finally {
      setAppointmentSaving(false);
    }
  }

  async function handleDeleteAppointment(appointmentId) {
    if (!window.confirm("Delete this appointment?")) {
      return;
    }

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/appointments/${appointmentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleUnauthorized("appointments/delete");
        return;
      }

      if (!response.ok) {
        throw new Error(
          "Could not delete appointment."
        );
      }

      await loadAppointments();
    } catch (err) {
      setError(
        err.message || "Could not delete appointment."
      );
    }
  }

  // =========================================================
  // PAGE LOADERS
  // =========================================================

  useEffect(() => {
    if (!token) return;

    if (page === "Dashboard") {
      loadDashboard();
    }

    if (page === "Products") {
      loadProducts();
    }

    if (page === "Leads") {
      loadLeads();
    }

    if (page === "Appointments") {
      loadAppointments();
    }
  }, [token, page]);

  // =========================================================
  // LOGIN PAGE
  // =========================================================

  // =========================================================
// LOGIN / REGISTER
// =========================================================

if (!token) {
  if (authMode === "register") {
    return (
      <RegisterPage
        onRegistered={handleRegistered}
        onBackToLogin={() => {
          setAuthMode("login");
          setError("");
        }}
      />
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          AI Business Assistant
        </div>

        <h1>Welcome back</h1>

        <p className="login-subtitle">
          Sign in to manage your AI assistant.
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="you@example.com"
            required
          />

          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            placeholder="Password"
            required
          />

          <button
            type="submit"
            className="login-button"
            disabled={loginLoading}
          >
            {loginLoading
              ? "Signing in..."
              : "Sign In"}
          </button>
        </form>

        <button
          type="button"
          className="cancel-button"
          style={{
            width: "100%",
            marginTop: "12px",
          }}
          onClick={() => {
            setAuthMode("register");
            setError("");
          }}
        >
          Create Account
        </button>
      </div>
    </div>
  );
}

// =========================================================
// FIRST-TIME BUSINESS SETUP
// =========================================================

if (needsBusinessSetup) {
  return (
    <BusinessSetupPage
      token={token}
      onUnauthorized={handleUnauthorized}
      onCompleted={(newBusiness) => {
        setBusiness(newBusiness);
        setNeedsBusinessSetup(false);
        setPage("Dashboard");
        setError("");
      }}
    />
  );
}
  // =========================================================
  // DASHBOARD PAGE
  // =========================================================

  function DashboardPage() {
    const cards = [
      ["Products", stats.products],
      ["Leads", stats.leads],
      ["Appointments", stats.appointments],
      ["Conversations", stats.conversations],
      ["Documents", stats.documents],
      ["Knowledge Items", stats.knowledge_items],
    ];

    if (loading) {
      return (
        <div className="panel">
          Loading dashboard...
        </div>
      );
    }

    return (
      <>
        <section className="stats-grid">
          {cards.map(([label, value]) => (
            <div className="stat-card" key={label}>
              <p>{label}</p>
              <h2>{value}</h2>
            </div>
          ))}
        </section>

        <section className="dashboard-grid">
          <div className="panel">
            <h2>Business Overview</h2>

            <div className="activity">
              <p>Products</p>
              <span>{stats.products}</span>
            </div>

            <div className="activity">
              <p>Sales Leads</p>
              <span>{stats.leads}</span>
            </div>

            <div className="activity">
              <p>Appointments</p>
              <span>{stats.appointments}</span>
            </div>

            <div className="activity">
              <p>Conversations</p>
              <span>{stats.conversations}</span>
            </div>
          </div>

          <div className="panel">
            <h2>Assistant Status</h2>

            <div className="status-row">
              <span>Backend</span>
              <strong>Online</strong>
            </div>

            <div className="status-row">
              <span>Database</span>
              <strong>Connected</strong>
            </div>

            <div className="status-row">
              <span>AI</span>
              <strong>Fallback Mode</strong>
            </div>
          </div>
        </section>
      </>
    );
  }

  // =========================================================
  // PRODUCTS PAGE
  // =========================================================

  function ProductsPage() {
    return (
      <div className="products-page">
        <div className="panel">
          <h2>Add Product</h2>

          <form
            className="product-form"
            onSubmit={handleCreateProduct}
          >
            <input
              name="name"
              placeholder="Product name"
              value={productForm.name}
              onChange={handleProductInput}
              required
            />

            <input
              name="category"
              placeholder="Category"
              value={productForm.category}
              onChange={handleProductInput}
            />

            <input
              name="description"
              placeholder="Description"
              value={productForm.description}
              onChange={handleProductInput}
            />

            <input
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Price"
              value={productForm.price}
              onChange={handleProductInput}
              required
            />

            <input
              name="stock"
              type="number"
              min="0"
              placeholder="Stock"
              value={productForm.stock}
              onChange={handleProductInput}
              required
            />

            <button
              className="login-button"
              disabled={productSaving}
            >
              {productSaving
                ? "Saving..."
                : "Add Product"}
            </button>
          </form>
        </div>

        <div className="panel">
          <h2>Products</h2>

          {productsLoading ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p>No products yet.</p>
          ) : (
            <div className="product-list">
              {products.map((product) => (
                <div
                  className="product-row"
                  key={product.id}
                >
                  {editingProductId === product.id ? (
                    <div className="edit-product-form">
                      <input
                        name="name"
                        value={editProductForm.name}
                        onChange={handleEditProductInput}
                        placeholder="Name"
                      />

                      <input
                        name="category"
                        value={editProductForm.category}
                        onChange={handleEditProductInput}
                        placeholder="Category"
                      />

                      <input
                        name="description"
                        value={editProductForm.description}
                        onChange={handleEditProductInput}
                        placeholder="Description"
                      />

                      <input
                        name="price"
                        type="number"
                        step="0.01"
                        value={editProductForm.price}
                        onChange={handleEditProductInput}
                        placeholder="Price"
                      />

                      <input
                        name="stock"
                        type="number"
                        value={editProductForm.stock}
                        onChange={handleEditProductInput}
                        placeholder="Stock"
                      />

                      <div className="edit-actions">
                        <button
                          type="button"
                          className="login-button"
                          onClick={() =>
                            handleUpdateProduct(product.id)
                          }
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          className="cancel-button"
                          onClick={() =>
                            setEditingProductId(null)
                          }
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3>{product.name}</h3>

                        <p>
                          {product.description ||
                            "No description"}
                        </p>

                        <span>
                          {product.category ||
                            "Uncategorized"}
                        </span>
                      </div>

                      <div className="product-meta">
                        <strong>
                          $
                          {Number(
                            product.price
                          ).toFixed(2)}
                        </strong>

                        <span>
                          Stock: {product.stock}
                        </span>

                        <button
                          className="edit-button"
                          onClick={() =>
                            startEditingProduct(product)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() =>
                            handleDeleteProduct(product.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================
  // LEADS PAGE
  // =========================================================

  function LeadsPage() {
    return (
      <div className="products-page">
        <div className="panel">
          <h2>Add Lead</h2>

          <form
            className="product-form"
            onSubmit={handleCreateLead}
          >
            <input
              name="name"
              placeholder="Customer name"
              value={leadForm.name}
              onChange={handleLeadInput}
              required
            />

            <input
              name="email"
              type="email"
              placeholder="Email"
              value={leadForm.email}
              onChange={handleLeadInput}
            />

            <input
              name="phone"
              placeholder="Phone"
              value={leadForm.phone}
              onChange={handleLeadInput}
            />

            <input
              name="interest"
              placeholder="Interest"
              value={leadForm.interest}
              onChange={handleLeadInput}
            />

            <button
              className="login-button"
              disabled={leadSaving}
            >
              {leadSaving ? "Saving..." : "Add Lead"}
            </button>
          </form>
        </div>

        <div className="panel">
          <h2>Customer Leads</h2>

          {leadsLoading ? (
            <p>Loading leads...</p>
          ) : leads.length === 0 ? (
            <p>No leads yet.</p>
          ) : (
            <div className="product-list">
              {leads.map((lead) => (
                <div
                  className="product-row"
                  key={lead.id}
                >
                  {editingLeadId === lead.id ? (
                    <div className="edit-product-form">
                      <input
                        name="name"
                        value={editLeadForm.name}
                        onChange={handleEditLeadInput}
                      />

                      <input
                        name="email"
                        value={editLeadForm.email}
                        onChange={handleEditLeadInput}
                      />

                      <input
                        name="phone"
                        value={editLeadForm.phone}
                        onChange={handleEditLeadInput}
                      />

                      <input
                        name="interest"
                        value={editLeadForm.interest}
                        onChange={handleEditLeadInput}
                      />

                      <select
                        name="status"
                        value={editLeadForm.status}
                        onChange={handleEditLeadInput}
                      >
                        <option value="new">New</option>
                        <option value="contacted">
                          Contacted
                        </option>
                        <option value="qualified">
                          Qualified
                        </option>
                        <option value="converted">
                          Converted
                        </option>
                        <option value="closed">
                          Closed
                        </option>
                      </select>

                      <div className="edit-actions">
                        <button
                          type="button"
                          className="login-button"
                          onClick={() =>
                            handleUpdateLead(lead.id)
                          }
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          className="cancel-button"
                          onClick={() =>
                            setEditingLeadId(null)
                          }
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3>{lead.name}</h3>

                        <p>
                          {lead.interest ||
                            "No interest recorded"}
                        </p>

                        <span>
                          {lead.email || "No email"}
                          {" • "}
                          {lead.phone || "No phone"}
                        </span>
                      </div>

                      <div className="product-meta">
                        <strong>
                          {lead.status || "new"}
                        </strong>

                        <button
                          className="edit-button"
                          onClick={() =>
                            startEditingLead(lead)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() =>
                            handleDeleteLead(lead.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================
  // APPOINTMENTS PAGE
  // =========================================================

  function AppointmentsPage() {
    return (
      <div className="products-page">
        <div className="panel">
          <h2>Create Appointment</h2>

          <form
            className="product-form"
            onSubmit={handleCreateAppointment}
          >
            <input
              name="customer_name"
              placeholder="Customer name"
              value={appointmentForm.customer_name}
              onChange={handleAppointmentInput}
              required
            />

            <input
              name="customer_phone"
              placeholder="Phone"
              value={appointmentForm.customer_phone}
              onChange={handleAppointmentInput}
            />

            <input
              name="customer_email"
              type="email"
              placeholder="Email"
              value={appointmentForm.customer_email}
              onChange={handleAppointmentInput}
            />

            <input
              name="appointment_time"
              type="datetime-local"
              value={appointmentForm.appointment_time}
              onChange={handleAppointmentInput}
              required
            />

            <input
              name="notes"
              placeholder="Notes"
              value={appointmentForm.notes}
              onChange={handleAppointmentInput}
            />

            <button
              className="login-button"
              disabled={appointmentSaving}
            >
              {appointmentSaving
                ? "Creating..."
                : "Create Appointment"}
            </button>
          </form>
        </div>

        <div className="panel">
          <h2>Appointments</h2>

          {appointmentsLoading ? (
            <p>Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <p>No appointments yet.</p>
          ) : (
            <div className="product-list">
              {appointments.map((appointment) => (
                <div
                  className="product-row"
                  key={appointment.id}
                >
                  {editingAppointmentId ===
                  appointment.id ? (
                    <div className="edit-product-form">
                      <input
                        name="customer_name"
                        value={
                          editAppointmentForm.customer_name
                        }
                        onChange={
                          handleEditAppointmentInput
                        }
                        placeholder="Customer name"
                      />

                      <input
                        name="customer_phone"
                        value={
                          editAppointmentForm.customer_phone
                        }
                        onChange={
                          handleEditAppointmentInput
                        }
                        placeholder="Phone"
                      />

                      <input
                        name="customer_email"
                        type="email"
                        value={
                          editAppointmentForm.customer_email
                        }
                        onChange={
                          handleEditAppointmentInput
                        }
                        placeholder="Email"
                      />

                      <input
                        name="appointment_time"
                        type="datetime-local"
                        value={
                          editAppointmentForm.appointment_time
                        }
                        onChange={
                          handleEditAppointmentInput
                        }
                      />

                      <input
                        name="notes"
                        value={editAppointmentForm.notes}
                        onChange={
                          handleEditAppointmentInput
                        }
                        placeholder="Notes"
                      />

                      <select
                        name="status"
                        value={editAppointmentForm.status}
                        onChange={
                          handleEditAppointmentInput
                        }
                      >
                        <option value="scheduled">
                          Scheduled
                        </option>

                        <option value="confirmed">
                          Confirmed
                        </option>

                        <option value="completed">
                          Completed
                        </option>

                        <option value="cancelled">
                          Cancelled
                        </option>
                      </select>

                      <div className="edit-actions">
                        <button
                          type="button"
                          className="login-button"
                          disabled={appointmentSaving}
                          onClick={() =>
                            handleUpdateAppointment(
                              appointment.id
                            )
                          }
                        >
                          {appointmentSaving
                            ? "Saving..."
                            : "Save"}
                        </button>

                        <button
                          type="button"
                          className="cancel-button"
                          onClick={() =>
                            setEditingAppointmentId(null)
                          }
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3>
                          {appointment.customer_name}
                        </h3>

                        <p>
                          {appointment.appointment_time
                            ? new Date(
                                appointment.appointment_time
                              ).toLocaleString()
                            : "No time"}
                        </p>

                        <span>
                          {appointment.customer_email ||
                            "No email"}
                          {" • "}
                          {appointment.customer_phone ||
                            "No phone"}
                        </span>

                        {appointment.notes && (
                          <p>{appointment.notes}</p>
                        )}
                      </div>

                      <div className="product-meta">
                        <strong>
                          {appointment.status ||
                            "scheduled"}
                        </strong>

                        <button
                          className="edit-button"
                          onClick={() =>
                            startEditingAppointment(
                              appointment
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() =>
                            handleDeleteAppointment(
                              appointment.id
                            )
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================
  // PLACEHOLDER
  // =========================================================

  function PlaceholderPage({ title }) {
    return (
      <div className="panel">
        <h2>{title}</h2>

        <p>
          The {title.toLowerCase()} page will be connected
          next.
        </p>
      </div>
    );
  }

  // =========================================================
  // ROUTING
  // =========================================================

  function renderPage() {
    if (page === "Dashboard") {
      return <DashboardPage />;
    }

    if (page === "Chat") {
     return (
    <ChatPage
      token={token}
      onUnauthorized={handleUnauthorized}
      setError={setError}
    />
      );
    }

    if (page === "Products") {
      return <ProductsPage />;
    }

    if (page === "Leads") {
      return <LeadsPage />;
    }

    if (page === "Appointments") {
      return <AppointmentsPage />;
    }

    if (page === "Knowledge") {
  return (
    <KnowledgePage
      token={token}
      onUnauthorized={handleUnauthorized}
      setError={setError}
    />
     );
    }

    if (page === "Documents") {
    return (
    <DocumentsPage
      token={token}
      onUnauthorized={handleUnauthorized}
      setError={setError}
    />
      );
    }

   if (page === "Settings") {
  return (
    <SettingsPage
      token={token}
      onUnauthorized={handleUnauthorized}
      setError={setError}
      onBusinessUpdated={setBusiness}
    />
  );
}
    return <PlaceholderPage title={page} />;
  }

  const menuItems = [
    "Dashboard",
    "Chat",
    "Products",
    "Knowledge",
    "Documents",
    "Leads",
    "Appointments",
    "Settings",
  ];

  // =========================================================
  // MAIN
  // =========================================================

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          AI Business Assistant
        </div>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={
                page === item
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => {
                setPage(item);
                setError("");
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{page}</h1>

            <p>
              Manage your AI Business Assistant.
            </p>
          </div>

          <div className="user">
              {business?.business_name || "Business"}
          </div>
        </header>

        {error && (
          <div className="error-message dashboard-error">
            {error}
          </div>
        )}

        {renderPage()}
      </main>
    </div>
  );
}

export default App;