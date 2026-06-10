import React from "react";
const markAsRead = async (emailId) => {
  try {
    await fetch(`http://localhost:5000/api/emails/mark-read/${emailId}`, {
      method: "POST",
    });
  } catch (err) {
    console.error("Failed to mark email as read:", err);
  }
};

export default function InboxPanel({
  emails,
  loading,
  onRefresh,
  onSelectEmail,
  selectedEmailId,
}) {
  return (
    <div className="glass-panel right-panel">
      <div className="panel-header">
        <span>Inbox View</span>
        <button className="refresh-btn" onClick={onRefresh} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="email-list">
        {emails.map((email) => (
          <div
            key={email.id}
            className={`email-item ${
              selectedEmailId === email.id ? "selected" : ""
            }`}
            onClick={() => onSelectEmail(email)}
          >
            <div className="email-header">
              <span>{email.sender}</span>
              <span>
                {new Date(email.date).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="email-subject">{email.subject}</div>
            <div className="email-snippet">{email.snippet}</div>

            <button
              onClick={async (e) => {
                e.stopPropagation();
                await markAsRead(email.id);
                onRefresh();
              }}
            >
              Mark as Read
            </button>
          </div>
        ))}
        {emails.length === 0 && !loading && (
          <div
            style={{
              textAlign: "center",
              color: "var(--text-muted)",
              marginTop: "2rem",
            }}
          >
            No emails found.
          </div>
        )}
      </div>
    </div>
  );
}
