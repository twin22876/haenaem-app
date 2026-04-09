import { useAppContext } from '../context/AppContext';
import { Sun } from 'lucide-react';

const Login = () => {
  const { login } = useAppContext();

  return (
    <div className="page-container animate-in" style={{ background: 'var(--background)', alignItems: 'center', justifyContent: 'center', position: 'absolute', inset: 0, zIndex: 1000, paddingBottom: 40, paddingTop: 60 }}>
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
        <Sun size={64} color="var(--primary)" />
        <h1 style={{ fontSize: 32, marginTop: 16, letterSpacing: '-1px', color: 'var(--primary)', fontWeight: 800 }}>해냄</h1>
        <p style={{ fontSize: 16, marginTop: 8, color: 'var(--text-muted)', fontWeight: 500 }}>오늘도 해냄!</p>
      </div>
      
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 400 }}>
        <button onClick={login} style={{ background: '#FEE500', color: '#000000', padding: '16px', borderRadius: 'var(--radius-pill)', fontWeight: 600, fontSize: 16, display: 'flex', justifyContent: 'center', border: 'none', cursor: 'pointer' }}>카카오로 계속하기</button>
        <button onClick={login} style={{ background: '#FFFFFF', color: '#000000', padding: '16px', borderRadius: 'var(--radius-pill)', fontWeight: 600, fontSize: 16, border: '1px solid var(--border)', display: 'flex', justifyContent: 'center', cursor: 'pointer' }}>Google로 계속하기</button>
        <button onClick={login} style={{ background: 'inherit', color: 'var(--text-main)', padding: '16px', borderRadius: 'var(--radius-pill)', fontWeight: 600, fontSize: 15, border: '1px solid var(--border)', display: 'flex', justifyContent: 'center', cursor: 'pointer' }}>이메일로 로그인</button>
        
        <button onClick={login} style={{ background: 'transparent', color: 'var(--text-muted)', padding: '12px', fontWeight: 600, fontSize: 14, marginTop: 16, border: 'none', cursor: 'pointer' }}>아직 계정이 없으신가요? <span style={{ color: 'var(--primary)' }}>회원가입</span></button>
      </div>
    </div>
  );
};

export default Login;
