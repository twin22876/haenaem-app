import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import { AppProvider, useAppContext } from './context/AppContext';
import Splash from './pages/Splash';
import Onboarding from './pages/Onboarding';
import Login from './pages/Login';
import Home from './pages/Home';
import Feed from './pages/Feed';
import Create from './pages/Create';
import Verify from './pages/Verify';
import Profile from './pages/Profile';
import Friends from './pages/Friends';
import './index.css';

const AppContent = () => {
  const { isOnboarded, isAuthenticated } = useAppContext();

  if (!isOnboarded) return <Splash />; // Splash handles its own timeout to switch to Onboarding
  if (!isAuthenticated) return <Login />;

  return (
    <>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/create" element={<Create />} />
          <Route path="/verify/:id" element={<Verify />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
      <BottomNav />
    </>
  );
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
