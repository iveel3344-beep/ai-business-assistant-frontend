import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function KnowledgePage({
  token,
  onUnauthorized,
  setError,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "",
  });

  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    content: "",
    category: "",
  });

  async function loadKnowledge() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/knowledge`,
        {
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
          `Could not load knowledge: ${response.status}`
        );
      }

      const data = await response.json();

      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Could not load knowledge."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadKnowledge();
  }, []);

  function handleInput(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleCreate(event) {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/knowledge`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: form.title.trim(),
            content: form.content.trim(),
            category:
              form.category.trim() || null,
          }),
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not create knowledge item."
        );
      }

      setForm({
        title: "",
        content: "",
        category: "",
      });

      await loadKnowledge();
    } catch (err) {
      setError(
        err.message ||
          "Could not create knowledge item."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(item) {
    setEditingId(item.id);

    setEditForm({
      title: item.title || "",
      content: item.content || "",
      category: item.category || "",
    });
  }

  function handleEditInput(event) {
    const { name, value } = event.target;

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleUpdate(itemId) {
    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/knowledge/${itemId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: editForm.title.trim(),
            content: editForm.content.trim(),
            category:
              editForm.category.trim() || null,
          }),
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not update knowledge item."
        );
      }

      setEditingId(null);

      await loadKnowledge();
    } catch (err) {
      setError(
        err.message ||
          "Could not update knowledge item."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(itemId) {
    if (
      !window.confirm(
        "Delete this knowledge item?"
      )
    ) {
      return;
    }

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/knowledge/${itemId}`,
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
          "Could not delete knowledge item."
        );
      }

      await loadKnowledge();
    } catch (err) {
      setError(
        err.message ||
          "Could not delete knowledge item."
      );
    }
  }

  return (
    <div className="products-page">
      <div className="panel">
        <h2>Add Knowledge</h2>

        <form
          className="product-form"
          onSubmit={handleCreate}
        >
          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleInput}
            minLength={2}
            required
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleInput}
          />

          <textarea
            name="content"
            placeholder="Knowledge content"
            value={form.content}
            onChange={handleInput}
            minLength={2}
            required
          />

          <button
            className="login-button"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Add Knowledge"}
          </button>
        </form>
      </div>

      <div className="panel">
        <h2>Knowledge Base</h2>

        {loading ? (
          <p>Loading knowledge...</p>
        ) : items.length === 0 ? (
          <p>No knowledge items yet.</p>
        ) : (
          <div className="product-list">
            {items.map((item) => (
              <div
                className="product-row"
                key={item.id}
              >
                {editingId === item.id ? (
                  <div className="edit-product-form">
                    <input
                      name="title"
                      value={editForm.title}
                      onChange={handleEditInput}
                      placeholder="Title"
                    />

                    <input
                      name="category"
                      value={editForm.category}
                      onChange={handleEditInput}
                      placeholder="Category"
                    />

                    <textarea
                      name="content"
                      value={editForm.content}
                      onChange={handleEditInput}
                      placeholder="Content"
                    />

                    <div className="edit-actions">
                      <button
                        type="button"
                        className="login-button"
                        onClick={() =>
                          handleUpdate(item.id)
                        }
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        className="cancel-button"
                        onClick={() =>
                          setEditingId(null)
                        }
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <h3>{item.title}</h3>

                      <p>{item.content}</p>

                      <span>
                        {item.category ||
                          "Uncategorized"}
                      </span>
                    </div>

                    <div className="product-meta">
                      <button
                        className="edit-button"
                        onClick={() =>
                          startEditing(item)
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() =>
                          handleDelete(item.id)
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

export default KnowledgePage;