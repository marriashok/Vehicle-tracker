// vehicle-tracker-app/src/main.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx'; // 👈 Import your main component
import './index.css';         // 👈 Import your Tailwind CSS entry point

// Get the root element from index.html
const rootElement = document.getElementById('root');

// Ensure the root element exists before mounting
if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
}