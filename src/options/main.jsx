import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../ui/pages.css';
import Options from './Options.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <div className="min-h-screen bg-bg px-4 py-10 text-fg">
      <Options />
    </div>
  </StrictMode>,
);
