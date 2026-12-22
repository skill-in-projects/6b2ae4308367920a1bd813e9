import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import CataloguePage from './pages/CataloguePage.jsx'
import UploadPage from './pages/UploadPage.jsx'
import './App.css'

function Home() {
  return (
    <section className="hero">
      <h1>Supplier Stock Sync</h1>
      <p className="lead">
        Each morning, load the supplier&apos;s stock and price file. Every row is checked first, and only the good rows
        go into the shop&apos;s catalogue.
      </p>
      <div className="actions">
        <NavLink className="button" to="/upload">
          Go to Upload
        </NavLink>
        <NavLink className="button secondary" to="/catalogue">
          View catalogue
        </NavLink>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <HashRouter>
      <header className="topbar">
        <NavLink to="/" className="brand">
          Supplier Stock Sync
        </NavLink>
        <nav>
          <NavLink to="/upload">Upload</NavLink>
          <NavLink to="/catalogue">Catalogue</NavLink>
        </nav>
      </header>
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/catalogue" element={<CataloguePage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}
