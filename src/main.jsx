// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import "./index.css"; // Must match the CSS path
import { BrowserRouter } from 'react-router-dom' // Import this

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
        <App />
     
    </BrowserRouter>
  </React.StrictMode>
)