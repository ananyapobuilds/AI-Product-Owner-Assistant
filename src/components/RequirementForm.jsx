export default function RequirementForm({ requirement, setRequirement, handleGenerate, loading, error }) {
  const charCount = requirement.length;
  return (
    <div className="form-area">
      <textarea
        placeholder="Describe your requirement..."
        rows="6"
        value={requirement}
        onChange={(e) => setRequirement(e.target.value)}
      />
      {error ? (
        <div className="generation-error" role="alert">
          {error}
        </div>
      ) : null}
      <div className="form-footer">
        <div className="char-counter">{charCount} characters</div>
        <button
          onClick={handleGenerate}
          disabled={loading || !requirement.trim()}
          className={`btn primary ${loading ? "loading" : ""}`}
          aria-busy={loading}
        >
          {loading ? "Generating..." : "Generate User Story"}
        </button>
      </div>
    </div>
  );
}
