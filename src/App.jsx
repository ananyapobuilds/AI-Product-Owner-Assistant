import { useState, useEffect } from "react";
import "./App.css";
import logo from "./assets/logo.png";
import { jsPDF } from "jspdf";
import { Analytics } from "@vercel/analytics/react";
import { generateUserStory } from "./services/gemini";
import HistoryPanel from "./components/HistoryPanel";
import RequirementForm from "./components/RequirementForm";
import UserStoryCard from "./components/UserStoryCard";
function App() {
const [requirement, setRequirement] = useState("");
const [userStory, setUserStory] = useState("");
const [loading, setLoading] = useState(false);
const [copied, setCopied] = useState(false);
const [history, setHistory] = useState([]);
const [selectedHistoryIndex, setSelectedHistoryIndex] = useState(-1);
const [theme, setTheme] = useState("light");
const [generationError, setGenerationError] = useState("");
const handleGenerate = async () => {
  if (!requirement.trim()) {
    alert("Please enter a requirement.");
    return;
  }

  setGenerationError("");
  setLoading(true);

  try {
    const prompt = `
You are an experienced ServiceNow Product Owner.

Convert the following business requirement into one professional Agile User Story.

Return the output in exactly this format:

Title:
<Title>

Description:
<Description>

User Story:
As a...
I want...
So that...

Acceptance Criteria:
1.
2.
3.

Business Value:
<Business Value>

Requirement:
${requirement}

Do not include explanations.
Do not include markdown.
Return only the User Story.
`;


    const result = await generateUserStory(prompt);
    setUserStory(result);
    setHistory((prevHistory) => [
      {
        requirement,
        story: result,
      },
      ...prevHistory,
    ].slice(0, 5));
    setSelectedHistoryIndex(0);
  } catch (error) {
    console.error(error);
    setGenerationError(
      error.message || "I couldn't generate your user story right now. Please try again in a moment."
    );
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  try {
    const raw = localStorage.getItem("userStoryHistory");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setHistory(parsed.slice(0, 5));
        setSelectedHistoryIndex(-1);
      }
    }
  } catch (err) {
    console.error("Failed to load history from localStorage:", err);
  }
}, []);

useEffect(() => {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") setTheme(saved);
  } catch (err) {
    console.error("Failed to load theme:", err);
  }
}, []);

useEffect(() => {
  try {
    localStorage.setItem("userStoryHistory", JSON.stringify(history));
  } catch (err) {
    console.error("Failed to save history to localStorage:", err);
  }
}, [history]);

const handleDownloadPDF = () => {
  try {
    if (!userStory) return;
    const doc = new jsPDF();
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxLineWidth = pageWidth - margin * 2;

    const titleText = "AI Generated User Story";
    const dateText = new Date().toLocaleDateString();

    const titleFontSize = 16;
    const dateFontSize = 10;
    const bodyFontSize = 12;
    const lineHeight = bodyFontSize * 1.15;

    const renderHeader = (page = 1) => {
      doc.setFontSize(titleFontSize);
      doc.setTextColor(20, 20, 20);
      doc.setFont(undefined, "bold");
      const titleX = pageWidth / 2;
      doc.text(titleText, titleX, margin, { align: "center" });

      doc.setFontSize(dateFontSize);
      doc.setFont(undefined, "normal");
      doc.text(dateText, pageWidth - margin, margin, { align: "right" });
    };

    renderHeader();

    let y = margin + titleFontSize + 8;
    const lines = userStory.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];

      const isHeading =
        rawLine.startsWith("Title:") ||
        rawLine.startsWith("Description:") ||
        rawLine.startsWith("User Story:") ||
        rawLine.startsWith("Acceptance Criteria:") ||
        rawLine.startsWith("Business Value:");

      if (isHeading) {
        doc.setFontSize(bodyFontSize);
        doc.setFont(undefined, "bold");
        doc.setTextColor(79, 70, 229); // #4F46E5
      } else {
        doc.setFontSize(bodyFontSize);
        doc.setFont(undefined, "normal");
        doc.setTextColor(33, 33, 33);
      }

      const wrapped = doc.splitTextToSize(rawLine, maxLineWidth);

      for (let j = 0; j < wrapped.length; j++) {
        if (y + lineHeight > pageHeight - margin) {
          doc.addPage();
          renderHeader();
          y = margin + titleFontSize + 8;
        }

        doc.text(wrapped[j], margin, y);
        y += lineHeight;
      }
    }

    doc.save("UserStory.pdf");
  } catch (err) {
    console.error("PDF generation error:", err);
    alert("Failed to generate PDF.");
  }
};

const sections = userStory ? userStory.split("\n") : [];
const handleCopy = () => {
  navigator.clipboard.writeText(userStory);
  setCopied(true);
  setTimeout(() => setCopied(false), 2000);
};
  return (
    <div className={`app-container ${theme === "dark" ? "dark" : "light"}`}>
      <header className="app-header">
        <div>
          <p className="eyebrow toolkit-label">AI PRODUCT TOOLKIT - Create User Stories and ACC in a snap!</p>
          <div className="title-row">
            <div className="app-logo" aria-hidden="true">
              <img src={logo} alt="AI Product Owner Assistant logo" />
            </div>
            <div>
              <h1>AI Product Owner Assistant</h1>
            </div>
          </div>
          <p className="subtitle">
            Generate User Stories, Acceptance Criteria, Business Value and Agile documentation using AI.
          </p>
          <p className="hero-copy">
            Generate professional user stories instantly, keep the best ideas in one place, and export them as a clean PDF.
          </p>
        </div>

        <button
          aria-pressed={theme === "dark"}
          onClick={() => {
            const next = theme === "dark" ? "light" : "dark";
            setTheme(next);
            try {
              localStorage.setItem("theme", next);
            } catch (err) {}
          }}
          className="theme-toggle"
          title="Toggle dark mode"
        >
          {theme === "dark" ? "🌙 Dark mode" : "☀️ Light mode"}
        </button>
      </header>

      <div className="app-layout">
        <HistoryPanel
          history={history}
          onSelect={(item, index) => {
            setRequirement(item.requirement);
            setUserStory(item.story);
            setSelectedHistoryIndex(index);
          }}
          selectedIndex={selectedHistoryIndex}
        />

        <main className="main" aria-busy={loading}>
          <RequirementForm
            requirement={requirement}
            setRequirement={setRequirement}
            handleGenerate={handleGenerate}
            loading={loading}
            error={generationError}
          />

          {userStory ? (
            <UserStoryCard
              userStory={userStory}
              sections={sections}
              copied={copied}
              onCopy={handleCopy}
              onDownloadPDF={handleDownloadPDF}
            />
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">✨</div>
              <div>
                <h2>Ready for your first AI story?</h2>
                <p>
                  Paste a requirement above and click Generate. Your latest stories will appear here and in Recent User Stories.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="app-footer">
        <p>Version 1.0 • Built with React + Gemini AI + jsPDF</p>
        <p>Designed & Developed by Ananya Mohapatra</p>
      </footer>
      <Analytics />
    </div>
  );

}

export default App;