import { useEffect, useRef, useState } from "react";
import "./PublicChatWidget.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function PublicChatWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [businessLoading, setBusinessLoading] =
    useState(true);

  const [business, setBusiness] = useState({
    id: null,
    business_name: "Business",
    industry: "",
    preferred_language: "en",
  });

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! How can I help you today?",
    },
  ]);

  const bottomRef = useRef(null);

  // =========================================================
  // BUSINESS ID FROM URL
  // =========================================================

  function getBusinessId() {
    const params = new URLSearchParams(
      window.location.search
    );

    const value = params.get("business_id");

    if (!value) {
      return 1;
    }

    const parsed = Number(value);

    if (
      !Number.isInteger(parsed) ||
      parsed <= 0
    ) {
      return 1;
    }

    return parsed;
  }

  const [businessId] = useState(
    getBusinessId
  );

  // =========================================================
  // CUSTOMER SESSION
  // =========================================================

  function getOrCreateSessionId() {
    const storageKey =
      `public_chat_session_${businessId}`;

    let sessionId =
      localStorage.getItem(storageKey);

    if (!sessionId) {
      sessionId =
        `website_${crypto.randomUUID()}`;

      localStorage.setItem(
        storageKey,
        sessionId
      );
    }

    return sessionId;
  }

  const [sessionId] = useState(
    getOrCreateSessionId
  );

  // =========================================================
  // LOAD BUSINESS
  // =========================================================

  async function loadBusiness() {
    setBusinessLoading(true);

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

      setBusiness({
        id: data.id,
        business_name:
          data.business_name || "Business",
        industry:
          data.industry || "",
        preferred_language:
          data.preferred_language || "en",
      });

      setMessages([
        {
          id: "welcome",
          role: "assistant",
          text: `Hi! Welcome to ${
            data.business_name ||
            "our business"
          }. How can I help you today?`,
        },
      ]);
    } catch (error) {
      console.error(
        "Public business load error:",
        error
      );

      setMessages([
        {
          id: "business-error",
          role: "assistant",
          text:
            "Sorry, this business assistant is currently unavailable.",
        },
      ]);
    } finally {
      setBusinessLoading(false);
    }
  }

  useEffect(() => {
    loadBusiness();
  }, [businessId]);

  // =========================================================
  // AUTO SCROLL
  // =========================================================

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // =========================================================
  // SEND MESSAGE
  // =========================================================

  async function sendMessage(event) {
    event.preventDefault();

    const cleanMessage =
      message.trim();

    if (
      !cleanMessage ||
      loading ||
      businessLoading ||
      !business.id
    ) {
      return;
    }

    setMessage("");
    setLoading(true);

    setMessages((current) => [
      ...current,
      {
        id: `user-${Date.now()}`,
        role: "user",
        text: cleanMessage,
      },
    ]);

    try {
      const response = await fetch(
        `${API_URL}/public/chat`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            business_id: business.id,
            session_id: sessionId,
            message: cleanMessage,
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
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : `Request failed: ${response.status}`
        );
      }

      if (!data?.reply) {
        throw new Error(
          "The assistant returned an empty response."
        );
      }

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: data.reply,
        },
      ]);
    } catch (error) {
      console.error(
        "Public chat error:",
        error
      );

      setMessages((current) => [
        ...current,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text:
            "Sorry, I could not process your message. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // =========================================================
  // ENTER TO SEND
  // =========================================================

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      if (
        !loading &&
        message.trim()
      ) {
        event.currentTarget.form?.requestSubmit();
      }
    }
  }

  // =========================================================
  // QUICK MESSAGE
  // =========================================================

  function selectQuickMessage(text) {
    setMessage(text);
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="public-chat-widget">

      {open && (
        <div className="public-chat-window">

          <div className="public-chat-header">

            <div className="public-chat-business">

              <div className="public-chat-avatar">
                {business.business_name
                  ?.charAt(0)
                  .toUpperCase() || "B"}
              </div>

              <div>
                <strong>
                  {business.business_name} Assistant
                </strong>

                <span>
                  {businessLoading
                    ? "Loading..."
                    : business.industry
                    ? `${business.industry} • Online`
                    : "Online"}
                </span>
              </div>

            </div>

            <button
              type="button"
              className="public-chat-close"
              onClick={() =>
                setOpen(false)
              }
            >
              ×
            </button>

          </div>

          <div className="public-chat-messages">

            {messages.map((item) => (
              <div
                key={item.id}
                className={
                  item.role === "user"
                    ? "public-message-row public-user-row"
                    : "public-message-row public-assistant-row"
                }
              >
                <div
                  className={
                    item.role === "user"
                      ? "public-message public-user-message"
                      : "public-message public-assistant-message"
                  }
                >
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="public-message-row public-assistant-row">
                <div className="public-message public-assistant-message">
                  Thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />

          </div>

          <div className="public-quick-messages">

            <button
              type="button"
              onClick={() =>
                selectQuickMessage(
                  "What are your opening hours?"
                )
              }
            >
              Opening hours
            </button>

            <button
              type="button"
              onClick={() =>
                selectQuickMessage(
                  "What products do you have?"
                )
              }
            >
              Products
            </button>

            <button
              type="button"
              onClick={() =>
                selectQuickMessage(
                  "I want to book an appointment."
                )
              }
            >
              Appointment
            </button>

          </div>

          <form
            className="public-chat-input"
            onSubmit={sendMessage}
          >

            <textarea
              value={message}
              onChange={(event) =>
                setMessage(
                  event.target.value
                )
              }
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              maxLength={4000}
              rows={1}
              disabled={
                loading ||
                businessLoading ||
                !business.id
              }
            />

            <button
              type="submit"
              disabled={
                loading ||
                businessLoading ||
                !business.id ||
                !message.trim()
              }
            >
              {loading
                ? "..."
                : "Send"}
            </button>

          </form>

        </div>
      )}

      <button
        type="button"
        className="public-chat-button"
        onClick={() =>
          setOpen(
            (current) => !current
          )
        }
      >
        {open ? "×" : "Chat"}
      </button>

    </div>
  );
}

export default PublicChatWidget;