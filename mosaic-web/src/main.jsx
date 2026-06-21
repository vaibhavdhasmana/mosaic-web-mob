import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MosaicWall from './pages/MosaicWall.jsx';
import './styles.css';

const DEFAULT_EVENT_ID = import.meta.env.VITE_DEFAULT_EVENT_ID || 'wedding-2026';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={`/wall/${DEFAULT_EVENT_ID}`} replace />} />
        <Route path="/wall/:eventId" element={<MosaicWall />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
