export default function HistoryPanel({ history, onSelect, selectedIndex }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-card">
        <h2 className="history-title">🕘 Recent User Stories</h2>

        {history.length === 0 ? (
          <p>No user stories generated yet.</p>
        ) : (
          history.map((item, index) => (
            <div
              key={index}
              onClick={() => onSelect(item, index)}
              className={`history-item ${selectedIndex === index ? "selected" : ""}`}
            >
              {item.requirement.length > 45
                ? item.requirement.substring(0, 45) + "..."
                : item.requirement}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
