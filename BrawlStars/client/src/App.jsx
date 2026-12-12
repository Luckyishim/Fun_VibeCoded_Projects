import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Brawlers from './pages/Brawlers';
import Mastered from './pages/Mastered';
import Stats from './pages/Stats';
import Admin from './pages/Admin';
import BrawlerForm from './pages/BrawlerForm';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/brawlers" element={<Brawlers />} />
          <Route path="/brawlers/new" element={<BrawlerForm />} />
          <Route path="/brawlers/:id/edit" element={<BrawlerForm edit />} />
          <Route path="/mastered" element={<Mastered />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}