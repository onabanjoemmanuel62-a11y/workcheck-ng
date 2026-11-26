import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import SubmitReview from './pages/SubmitReview';
import CompanyProfile from './pages/CompanyProfile';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/company/:slug" element={<CompanyProfile />} />
            <Route path="/submit" element={<SubmitReview />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}