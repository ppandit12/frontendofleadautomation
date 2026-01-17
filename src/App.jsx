import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Upload from './pages/Upload';
import Dashboard from './pages/Dashboard';
import CallSummaries from './pages/CallSummaries';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <aside className="sidebar">
          <div className="logo">
            <div className="logo-icon">🚀</div>
            <span className="logo-text">Lead Automation</span>
          </div>
          
          <nav>
            <ul className="nav-menu">
              <li>
                <NavLink 
                  to="/" 
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  end
                >
                  <span className="nav-icon">📊</span>
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink 
                  to="/upload" 
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <span className="nav-icon">📤</span>
                  <span>Upload Leads</span>
                </NavLink>
              </li>
              <li>
                <NavLink 
                  to="/call-summaries" 
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <span className="nav-icon">📞</span>
                  <span>Call Summaries</span>
                </NavLink>
              </li>
            </ul>
          </nav>
        </aside>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/call-summaries" element={<CallSummaries />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
