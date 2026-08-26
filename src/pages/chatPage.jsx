import { useEffect, useRef, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";
  
function ChatPage({
  token,
  onUnauthorized,
  setError,
}) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] =
    useState(false);

  const messagesEndRef = useRef(null);

  // =========================================================
  // SESSION ID
  // =========================================================

  function getOrCreateSessionId() {
    let sessionId =
      localStorage.getItem("chat_session_id");

    if (!sessionId) {
      sessionId = `customer_${crypto.randomUUID()}`;

      localStorage.setItem(
        "chat_session_id",
        sessionId
      );
    }

    return sessionId;
  }

  const [sessionId, setSessionId] = useState(
    getOrCreateSessionId
  );

  // =========================================================
  // SCROLL TO BOTTOM
  // =========================================================

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // =========================================================
  // LOAD HISTORY
  // =========================================================

  async function loadHistory() {
    if (!token) {
      return;
    }

    setHistoryLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/chat/history?session_id=${encodeURIComponent(
          sessionId
        )}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // DEBUG: tells us exactly which request caused logout
      if (response.status === 401) {
        onUnauthorized("chat/history");
        return;
      }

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

        throw new Error(
          `Could not load chat history: ${response.status}`
        );
      }

      if (!Array.isArray(data)) {
        setMessages([]);
        return;
      }

      // Backend returns newest first.
      // Reverse it so oldest appears first in chat.
      const orderedHistory = [...data].reverse();

      const convertedMessages = [];

      orderedHistory.forEach((conversation) => {
        if (conversation.user_message) {
          convertedMessages.push({
            id: `user-${conversation.id}`,
            role: "user",
            text: conversation.user_message,
          });
        }

        if (conversation.ai_reply) {
          convertedMessages.push({
            id: `assistant-${conversation.id}`,
            role: "assistant",
            text: conversation.ai_reply,
          });
        }
      });

      setMessages(convertedMessages);
    } catch (err) {
      console.error(
        "Chat history error:",
        err
      );

      setError(
        err.message ||
          "Could not load chat history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  // =========================================================
  // LOAD HISTORY WHEN SESSION CHANGES
  // =========================================================

  useEffect(() => {
    if (token && sessionId) {
      loadHistory();
    }
  }, [token, sessionId]);

  // =========================================================
  // SEND MESSAGE
  // =========================================================

  async function handleSendMessage(event) {
    event.preventDefault();

    const cleanMessage = message.trim();

    if (!cleanMessage || loading) {
      return;
    }

    setMessage("");
    setError("");
    setLoading(true);

    const temporaryUserMessage = {
      id: `user-temp-${Date.now()}`,
      role: "user",
      text: cleanMessage,
    };

    setMessages((current) => [
      ...current,
      temporaryUserMessage,
    ]);

    try {
      const response = await fetch(
        `${API_URL}/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            message: cleanMessage,
            session_id: sessionId,
          }),
        }
      );

      // DEBUG: tells us POST /chat caused the 401
      if (response.status === 401) {
        onUnauthorized("chat");
        return;
      }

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
          `Chat request failed: ${response.status}`
        );
      }

      if (!data?.reply) {
        throw new Error(
          "The assistant returned an empty response."
        );
      }

      const assistantMessage = {
        id: `assistant-temp-${Date.now()}`,
        role: "assistant",
        text: data.reply,
      };

      setMessages((current) => [
        ...current,
        assistantMessage,
      ]);
    } catch (err) {
      console.error(
        "Chat error:",
        err
      );

      setError(
        err.message ||
          "Could not send message."
      );

      setMessages((current) => [
        ...current,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text:
            "Sorry, I could not process that message.",
          error: true,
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

      if (!loading && message.trim()) {
        event.currentTarget.form?.requestSubmit();
      }
    }
  }

  // =========================================================
  // CLEAR SCREEN
  // =========================================================

  function clearChatScreen() {
    setMessages([]);
    setError("");
  }

  // =========================================================
  // NEW SESSION
  // =========================================================

  function startNewSession() {
    const newSessionId =
      `customer_${crypto.randomUUID()}`;

    localStorage.setItem(
      "chat_session_id",
      newSessionId
    );

    setMessages([]);
    setMessage("");
    setError("");

    setSessionId(newSessionId);
  }

  // =========================================================
  // QUICK MESSAGE
  // =========================================================

  function useQuickMessage(text) {
    setMessage(text);
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="chat-page">

      <div className="panel chat-panel">

        {/* HEADER */}

        <div className="chat-header">

          <div>
            <h2>
              AI Customer Assistant
            </h2>

            <p className="helper-text">
              Test how your assistant responds
              to customers.
            </p>

            <p className="helper-text">
              Session: {sessionId}
            </p>
          </div>

          <div className="chat-header-actions">

            <button
              type="button"
              className="edit-button"
              onClick={loadHistory}
              disabled={
                historyLoading ||
                loading
              }
            >
              {historyLoading
                ? "Loading..."
                : "Refresh History"}
            </button>

            <button
              type="button"
              className="cancel-button"
              onClick={clearChatScreen}
              disabled={loading}
            >
              Clear Screen
            </button>

            <button
              type="button"
              className="delete-button"
              onClick={startNewSession}
              disabled={loading}
            >
              New Session
            </button>

          </div>

        </div>

        {/* QUICK QUESTIONS */}

        <div className="quick-messages">

          <button
            type="button"
            onClick={() =>
              useQuickMessage(
                "What are your opening hours?"
              )
            }
          >
            Opening hours
          </button>

          <button
            type="button"
            onClick={() =>
              useQuickMessage(
                "What products do you have?"
              )
            }
          >
            Products
          </button>

          <button
            type="button"
            onClick={() =>
              useQuickMessage(
                "How much is the Oslo Sofa?"
              )
            }
          >
            Product price
          </button>

          <button
            type="button"
            onClick={() =>
              useQuickMessage(
                "I want to book an appointment."
              )
            }
          >
            Book appointment
          </button>

        </div>

        {/* CHAT MESSAGES */}

        <div className="chat-messages">

          {historyLoading &&
          messages.length === 0 ? (

            <div className="chat-empty">
              Loading conversation history...
            </div>

          ) : messages.length === 0 ? (

            <div className="chat-empty">

              <h3>
                Start a conversation
              </h3>

              <p>
                Send a customer question to
                test your AI Business Assistant.
              </p>

            </div>

          ) : (

            messages.map((item) => (

              <div
                key={item.id}
                className={
                  item.role === "user"
                    ? "chat-message-row user-row"
                    : "chat-message-row assistant-row"
                }
              >

                <div
                  className={
                    item.role === "user"
                      ? "chat-bubble user-bubble"
                      : item.error
                      ? "chat-bubble assistant-bubble error-bubble"
                      : "chat-bubble assistant-bubble"
                  }
                >

                  <div className="message-label">
                    {item.role === "user"
                      ? "Customer"
                      : "AI Assistant"}
                  </div>

                  <div className="message-text">
                    {item.text}
                  </div>

                </div>

              </div>

            ))

          )}

          {/* THINKING */}

          {loading && (

            <div className="chat-message-row assistant-row">

              <div className="chat-bubble assistant-bubble">

                <div className="message-label">
                  AI Assistant
                </div>

                <div className="typing-indicator">
                  Thinking...
                </div>

              </div>

            </div>

          )}

          <div ref={messagesEndRef} />

        </div>

        {/* INPUT */}

        <form
          className="chat-input-container"
          onSubmit={handleSendMessage}
        >

          <textarea
            value={message}
            onChange={(event) =>
              setMessage(
                event.target.value
              )
            }
            onKeyDown={handleKeyDown}
            placeholder="Type a customer question..."
            maxLength={4000}
            rows={2}
            disabled={loading}
          />

          <button
            type="submit"
            className="chat-send-button"
            disabled={
              loading ||
              !message.trim()
            }
          >
            {loading
              ? "Sending..."
              : "Send"}
          </button>

        </form>

        {/* FOOTER */}

        <div className="chat-footer">

          <span>
            Enter to send
          </span>

          <span>
            {message.length}/4000
          </span>

        </div>

      </div>

    </div>
  );
}

export default ChatPage;