import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { ScrubberApp } from './pages/ScrubberApp';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<ScrubberApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
