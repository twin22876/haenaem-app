import { useState, useEffect } from 'react';
import { Sun } from 'lucide-react';
import Onboarding from './Onboarding';

const Splash = () => {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!showSplash) return <Onboarding />;

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: 'var(--primary)', 
      color: 'white',
      position: 'absolute',
      inset: 0,
      zIndex: 9999
    }}>
      <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Sun size={80} color="white" strokeWidth={2} />
        <h1 style={{ fontSize: 36, marginTop: 24, letterSpacing: '-1px' }}>해냄</h1>
        <p style={{ fontSize: 18, marginTop: 8, opacity: 0.9 }}>오늘도 해냄!</p>
      </div>
    </div>
  );
};

export default Splash;
