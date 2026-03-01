import React from 'react';
import { createRoot } from 'react-dom/client';
import Sidebar from './Sidebar';
import '../style.css';

function init() {
  // Check if we already injected
  if (document.getElementById('gemini-minutes-root')) return;

  const container = document.createElement('div');
  container.id = 'gemini-minutes-root';
  
  const shadow = container.attachShadow({ mode: 'open' });
  const rootContainer = document.createElement('div');
  shadow.appendChild(rootContainer);

  const styleLink = document.createElement('link');
  styleLink.rel = 'stylesheet';
  styleLink.href = chrome.runtime.getURL('assets/content.css');
  shadow.appendChild(styleLink);

  // CRITICAL: Inject as a sibling to BODY, inside HTML
  // This allows us to transform the body without moving the sidebar
  document.documentElement.appendChild(container);

  const root = createRoot(rootContainer);
  root.render(<Sidebar />);
}

if (document.readyState === 'complete') {
  init();
} else {
  window.addEventListener('load', init);
}