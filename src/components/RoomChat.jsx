import { useState, useEffect, useRef } from "react";

export default function RoomChat({ messages = [], onSend }) {
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);
  const isFirstRender = useRef(true);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // Não faz scroll na primeira renderização
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Só faz scroll quando houver mensagens novas
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend?.(text.trim());
    setText("");
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#ffffff",
        borderRadius: "0.75rem",
        overflow: "hidden",
        border: "2px solid #e5e7eb",
      }}
    >
      {/* Área de Mensagens */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          padding: "1rem",
          background: "#f9fafb",
          minHeight: 0,
          maxHeight: "100%",
        }}
      >
        {messages.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "2rem 1rem",
              opacity: 0.5,
              fontSize: "0.875rem",
            }}
          >
            Nenhuma mensagem ainda. Seja o primeiro a enviar!
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              style={{
                marginBottom: "0.75rem",
                padding: "0.75rem",
                background: "#ffffff",
                borderRadius: "0.5rem",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
                border: "1px solid #e5e7eb",
                wordWrap: "break-word",
                overflowWrap: "break-word",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.25rem",
                  gap: "0.5rem",
                }}
              >
                <strong
                  style={{
                    color: "#1f2937",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {m.name}
                </strong>
                <span
                  style={{
                    fontSize: "0.7rem",
                    opacity: 0.5,
                    flexShrink: 0,
                  }}
                >
                  {new Date(m.timestamp).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div
                style={{
                  color: "#4b5563",
                  fontSize: "0.875rem",
                  lineHeight: 1.5,
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                  whiteSpace: "pre-wrap",
                }}
              >
                {m.text}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Formulário de Envio */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          gap: "0.5rem",
          padding: "0.75rem",
          background: "#ffffff",
          borderTop: "2px solid #e5e7eb",
          flexShrink: 0,
        }}
      >
        <input
          className="input"
          placeholder="Digite sua mensagem..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          style={{
            flex: 1,
            padding: "0.75rem",
            border: "2px solid #e5e7eb",
            borderRadius: "0.5rem",
            fontSize: "0.875rem",
            minWidth: 0,
          }}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!text.trim()}
          style={{
            padding: "0.75rem 1.25rem",
            borderRadius: "0.5rem",
            fontWeight: 600,
            fontSize: "0.875rem",
            flexShrink: 0,
            whiteSpace: "nowrap",
          }}
        >
          Enviar
        </button>
      </form>
    </div>
  );
}
