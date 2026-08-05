export default function UserStoryCard({ userStory, sections, copied, onCopy, onDownloadPDF }) {
  return (
    <div className="story-card">
      <div className="story-card-header">
        <div>
          <p className="eyebrow">Generated output</p>
          <h2>Generated User Story</h2>
        </div>

        <div className="story-actions">
          <button onClick={onCopy} className="btn success">
            {copied ? "✅ Copied" : "📋 Copy User Story"}
          </button>

          <button onClick={onDownloadPDF} className="btn">
            📄 Download PDF
          </button>
        </div>
      </div>

      <div className="story-lines">
        {sections.map((line, index) => {
          const isHeading =
            line.startsWith("Title:") ||
            line.startsWith("Description:") ||
            line.startsWith("User Story:") ||
            line.startsWith("Acceptance Criteria:") ||
            line.startsWith("Business Value:");

          return (
            <p key={index} className={isHeading ? "heading" : ""}>
              {line}
            </p>
          );
        })}
      </div>
    </div>
  );
}
