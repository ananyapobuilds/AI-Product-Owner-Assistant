# AI Product Owner Assistant

🚀 Live Demo:
https://ai-product-owner-assistant.vercel.app

**Version 1.0.0 MVP**

AI Product Owner Assistant is a premium SaaS-style React application that converts business requirements into polished Agile user stories, acceptance criteria, business value statements, and export-ready PDF documentation.

## Features

- AI-powered user story generation from plain English requirements
- Professional PDF export
- Dark mode with saved theme preference
- Recent story history stored locally in localStorage
- Responsive premium UI for both desktop and mobile
- Copy and export workflow for product owners and delivery teams

## Screenshots

### ☀️ Light Mode

![Light Mode](screenshots/light-mode.png)

### 🌙 Dark Modegit

![Dark Mode](screenshots/dark-mode.png)

### 🤖 Generated User Story

![Generated Story](screenshots/generated-story.png)

## Tech Stack

- React 19
- Vite 8
- JavaScript (ES modules)
- jsPDF for PDF generation
- Gemini AI via @google/genai
- CSS-driven responsive styling

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Open the local URL shown in the terminal (default: `http://localhost:5173`).

## Production Build

```bash
npm run build
```

## Project Structure

- index.html — application shell and entrypoint
- package.json — metadata, scripts, and dependencies
- `package-lock.json` — locked dependency tree
- `vite.config.js` — Vite configuration and server settings
- `src/` — application source
  - main.jsx — React bootstrap
  - App.jsx — core application flow and state management
  - `App.css` — styling and responsive layout
  - `assets/logo.png` — official application brand icon
  - `components/` — reusable UI components
  - services/gemini.js — AI generation service wrapper

## Release Notes

This initial public MVP release includes:

- polished AI story generation workflow
- PDF export capability
- persistent theme and story history
- premium UI presentation

## Future Roadmap

- user authentication and saved story accounts
- multiple AI persona modes
- editable story sections with rich text
- Markdown and DOCX export formats
- analytics and productivity dashboards

## Notes

- Keep `package-lock.json` committed for deterministic installs.
- `.gitignore` includes `node_modules`, `.env`, and `dist`.
