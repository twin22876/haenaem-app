import { NavLink } from 'react-router-dom';
import { Home, LayoutGrid, PlusCircle, Users, User } from 'lucide-react';

const BottomNav = () => {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Home size={24} />
        <span>홈</span>
      </NavLink>
      <NavLink to="/feed" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <LayoutGrid size={24} />
        <span>피드</span>
      </NavLink>
      <NavLink to="/create" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <PlusCircle size={28} style={{ strokeWidth: 2, color: 'var(--primary)', marginTop: -4 }} />
        <span style={{color: 'var(--primary)'}}>만들기</span>
      </NavLink>
      <NavLink to="/friends" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Users size={24} />
        <span>친구</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <User size={24} />
        <span>프로필</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;
