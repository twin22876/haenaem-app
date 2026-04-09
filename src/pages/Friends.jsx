import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, ChevronRight, CheckCircle2, Flame, Users, Hash } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const Friends = () => {
  const { globalUsers, followingIds, toggleFollow } = useAppContext();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('search'); // 'search', 'following'
  const [searchQuery, setSearchQuery] = useState('');

  // Derived state mapping
  const followingList = globalUsers.filter(u => followingIds.includes(u.userid));
  const suggestedList = globalUsers.filter(u => !followingIds.includes(u.userid)); // For MVP, suggested is anyone not followed

  const getFilteredList = () => {
    if (activeTab === 'following') {
      if (!searchQuery) return followingList;
      return followingList.filter(u => 
        u.name.includes(searchQuery) || 
        u.userid.includes(searchQuery) ||
        (u.status && u.status.includes(searchQuery))
      );
    }
    if (activeTab === 'search') {
      if (!searchQuery) return suggestedList.slice(0, 5); // Just show top 5 suggested if empty
      return globalUsers.filter(u => 
        u.name.includes(searchQuery) || 
        u.userid.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return [];
  };

  const filteredList = getFilteredList();

  return (
    <div className="page-container animate-in" style={{ paddingBottom: 110 }}>
      <div className="header" style={{ marginBottom: 20, padding: '8px 0' }}>
        <div>
          <h1 style={{ fontSize: 24, margin: 0, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
            친구들 👋
          </h1>
          <p style={{ marginTop: 6, marginBottom: 0, fontSize: 15, color: 'var(--text-muted)' }}>아이디로 친구를 찾아보세요!</p>
        </div>
        <div style={{ 
          background: 'var(--primary-light)', width: 40, height: 40,
          borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <Users size={20} color="var(--primary)" />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['search', 'following'].map(tab => {
          const labels = { search: '아이디로 검색🔍', following: `내 친구 (${followingList.length})` };
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSearchQuery(''); }}
              style={{
                flex: 1, padding: '12px 0', borderRadius: 16,
                background: isActive ? 'var(--text-main)' : 'var(--surface)',
                color: isActive ? 'white' : 'var(--text-muted)',
                fontWeight: isActive ? 700 : 600, fontSize: 14,
                boxShadow: isActive ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                border: isActive ? 'none' : '1px solid var(--border)'
              }}
            >
              {labels[tab]}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', marginBottom: 24 }}>
        <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
        <input 
          type="text" 
          placeholder={activeTab === 'search' ? "@아이디 또는 닉네임으로 검색..." : "내 친구 검색..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%', padding: '16px 16px 16px 44px', borderRadius: 16,
            border: '2px solid var(--primary-light)', background: 'var(--surface)',
            fontSize: 15, outline: 'none', color: 'var(--text-main)',
            caretColor: 'var(--primary)', transition: '0.2s',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
          }}
        />
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'search' && !searchQuery && (
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, paddingLeft: 4 }}>
            추천하는 해냄 메이트 ✨
          </div>
        )}

        {filteredList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            <p>검색 결과가 없습니다 🥲</p>
          </div>
        ) : (
          filteredList.map(user => (
            <FriendCard 
              key={user.userid} 
              user={user} 
              isFollowed={followingIds.includes(user.userid)}
              onFollowToggle={() => toggleFollow(user.userid)}
              onClick={() => navigate(`/profile/${user.userid}`)}
              mode={activeTab}
            />
          ))
        )}
      </div>
    </div>
  );
};

const FriendCard = ({ user, isFollowed, onFollowToggle, onClick, mode }) => {
  const [expanded, setExpanded] = useState(false);

  const handleActionClick = (e) => {
    e.stopPropagation();
    onFollowToggle();
  };

  const handleCardClick = () => {
    // If it's a following list, expand the card. If it's search, route to profile.
    if (mode === 'following') {
      setExpanded(!expanded);
    } else {
      onClick();
    }
  };

  return (
    <div className="card" onClick={handleCardClick} style={{ marginBottom: 14, padding: '16px', border: '1px solid var(--border)', cursor: 'pointer', transition: 'transform 0.1s' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Avatar Area */}
          <div onClick={(e) => { e.stopPropagation(); onClick(); }} style={{ 
            width: 52, height: 52, borderRadius: 26, 
            background: 'var(--primary-light)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--primary)', fontWeight: 800, fontSize: 18, cursor: 'pointer',
            border: '2px solid white', boxShadow: 'var(--shadow-sm)'
          }}>
            {user.name[0]}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: 'var(--text-main)' }}>{user.name}</h3>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{user.userid}</span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {user.streak > 0 && (
                <span style={{ fontSize: 11, color: 'var(--primary)', display: 'flex', alignItems: 'center', background: 'var(--primary-light)', padding: '2px 6px', borderRadius: 8, fontWeight: 700 }}>
                  <Flame size={10} style={{ marginRight: 2 }}/> {user.streak}일 연속
                </span>
              )}
              {user.status && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>· {user.status}</span>
              )}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div>
          <button 
            onClick={handleActionClick}
            style={{ 
              background: isFollowed ? '#F0F0F0' : 'var(--text-main)', 
              color: isFollowed ? 'var(--text-muted)' : 'white', 
              padding: '8px 14px', borderRadius: 14, fontSize: 13, fontWeight: 700, 
              display: 'flex', alignItems: 'center', gap: 4, border: 'none'
            }}
          >
            {isFollowed ? <CheckCircle2 size={16} /> : <UserPlus size={16} />}
            {isFollowed ? '팔로잉' : '팔로우'}
          </button>
        </div>
      </div>

      {/* Expanded Goals Area for my friends */}
      {expanded && mode === 'following' && (
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)', animation: 'fadeIn 0.2s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
             <h4 style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, fontWeight: 600 }}>현재 목표</h4>
             <span style={{ fontSize: 11, color: user.verifiedToday ? '#0E9F6E' : 'var(--text-muted)', fontWeight: 600 }}>
               {user.verifiedToday ? '오운완 달성 🎉' : '아직 인증 전'}
             </span>
          </div>
          
          <div style={{ 
            background: user.verifiedToday ? 'var(--secondary-light)' : '#F8F9FA', 
            padding: '12px 16px', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            border: user.verifiedToday ? '1px solid rgba(255, 192, 116, 0.3)' : '1px solid var(--border)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ 
                width: 32, height: 32, borderRadius: 16, background: user.verifiedToday ? 'white' : '#E8EAEF',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: user.verifiedToday ? '#0E9F6E' : 'var(--text-muted)'
              }}>
                <CheckCircle2 size={18} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: user.verifiedToday ? 'var(--text-main)' : 'var(--text-muted)' }}>
                  {user.recentGoal || "목표를 진행중이에요"}
                </div>
              </div>
            </div>
            <button onClick={() => onClick()} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', fontSize: 12, fontWeight: 600 }}>
              프로필 보기 <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Friends;
