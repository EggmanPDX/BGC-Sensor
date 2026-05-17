import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { PortfolioPage } from './components/PortfolioPage';

const Router: React.FC = () => {
  const [view, setView] = React.useState<'portfolio' | 'dashboard'>(
    window.location.hash === '#dashboard' ? 'dashboard' : 'portfolio'
  );

  React.useEffect(() => {
    const onHash = () => {
      setView(window.location.hash === '#dashboard' ? 'dashboard' : 'portfolio');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return view === 'dashboard' ? <App /> : <PortfolioPage />;
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Router />
  </React.StrictMode>
);
