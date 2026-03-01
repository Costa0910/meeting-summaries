# Gemini Meeting Minutes

Gemini Meeting Minutes is a powerful Chrome extension designed to record your online meetings and automatically generate highly accurate, structured meeting minutes using Google's Gemini 2.5 Flash AI model.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Manifest](https://img.shields.io/badge/manifest-v3-green.svg)
![License](https://img.shields.io/badge/license-MIT-lightgrey.svg)

## 🚀 Features

- **Tab Audio Capture**: Seamlessly records audio from your active browser tab (perfect for Google Meet, Zoom web, etc.).
- **AI-Powered Summarization**: Leverages Gemini 2.5 Flash to transform hours of audio into concise, actionable minutes.
- **Structured Output**: Generates Markdown-formatted minutes including:
  - Executive Summary
  - Key Discussion Points
  - Decisions Made
  - Action Items (with assignees and deadlines)
  - Outstanding Questions
- **Meeting History**: Keep track of all your past meetings and summaries in a searchable history.
- **Sleek Interface**: Modern, responsive UI with dark mode support, built with React and Tailwind CSS.
- **Sidebar Integration**: Access your meeting tools and history directly from a sidebar on any webpage.

## 🛠️ Tech Stack

- **Framework**: [React 18](https://reactjs.org/) with [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **AI**: [Google Gemini AI (@google/genai)](https://ai.google.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Browser APIs**: Manifest V3, Offscreen Documents, Tab Capture, Storage.

## 📦 Installation & Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A [Google Gemini API Key](https://aistudio.google.com/)

### 2. Clone the Repository
```bash
git clone https://github.com/Costa0910/meeting-summaries.git
cd meeting-summaries
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Build the Project
```bash
npm run build
```

### 5. Load the Extension in Chrome
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top right).
3. Click **Load unpacked**.
4. Select the `dist` folder in the project directory.

## ⚙️ Configuration

1. After installing, click the extension icon in your toolbar.
2. Click the **Settings** (gear) icon to open the options page.
3. Enter your **Gemini API Key**.
4. Save your settings.

## 📖 How to Use

1. **Start a Meeting**: Navigate to your meeting platform (e.g., Google Meet).
2. **Start Recording**: Open the Gemini Meeting Minutes popup and click the **Record (Mic)** button. The extension will start capturing the tab's audio.
3. **End Meeting**: Once the meeting is over, click the **Stop (Square)** button.
4. **AI Processing**: The extension will securely process the audio and generate your meeting minutes.
5. **Review**: View the generated summary in the popup or through the sidebar. You can access all past summaries in the **History** section.

## 🔒 Privacy & Security

- **Local Storage**: Your API Key and meeting summaries are stored locally in your browser's storage.
- **Audio Processing**: Audio is sent to Google's Gemini API for processing and is not stored on any other third-party servers.

## 📄 License

This project is licensed under the MIT License.
