import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Settings, Flame, ChevronRight, Image as ImageIcon, Copy, Check, Users, MapPin } from 'lucide-react';
import { CategoryIcon } from './Home';

const MOCK_ACHIEVEMENTS = [
  { id: 1, title: '첫 해냄', icon: '🌱', unlocked: true },
  { id: 2, title: '작심삼일 탈출', icon: '🔥', unlocked: true },
  { id: 3, title: '꾸준함의 시작', icon: '📅', unlocked: true },
  { id: 4, title: '오운완 마스터', icon: '💪', unlocked: false },
  { id: 5, title: '30일의 기적', icon: '🌟', unlocked: false }
];

const Profile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, goals, posts, getUserProfile, toggleFollow, followingIds } = useAppContext();
  
  const [activeTab, setActiveTab] = useState('goals'); // 'goals' or 'history'
  const [copied, setCopied] = useState(false);

  // Determine if viewing 'me' or 'other'
  // If no userId param, default to current user ID
  const targetId = userId || currentUser.userid;
  const profileData = getUserProfile(targetId);

  if (!profileData) {
    return (
      <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', paddingBottom: 110 }}>
        <h2 style={{ color: 'var(--text-muted)' }}>존재하지 않는 유저입니다.</h2>
        <button className="btn-primary" onClick={() => navigate(-1)} style={{ width: 'auto', marginTop: 16 }}>돌아가기</button>
      </div>
    );
  }

  const isMe = profileData.isMe;
  const isFollowing = profileData.isFollowed;

  // Filter posts for this specific user
  const userPosts = posts.filter(p => p.userid === profileData.userid);
  
  // If viewing my profile, show my actual goals managed by the app.
  // If viewing other profile, generate mock goals based on their status for MVP.
  const displayGoals = isMe ? goals : [
    { id: 991, category: profileData.category, title: profileData.recentGoal || '목표 진행 중', frequency: 'daily', verifiedToday: profileData.verifiedToday }
  ];

  const handleCopyId = () => {
    navigator.clipboard.writeText(profileData.userid);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page-container animate-in" style={{ padding: '0 0 90px 0' }}>
      {/* Header Info Banner */}
      <div style={{ 
        position: 'relative', 
        background: 'var(--primary-light)', 
        padding: '24px 20px 60px', 
        borderBottomRightRadius: '32px', 
        borderBottomLeftRadius: '32px' 
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!isMe && (
              <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer', color: 'var(--text-main)', marginLeft: -8 }}>
                <ChevronRight size={24} style={{ transform: 'rotate(180deg)' }} />
              </button>
            )}
            <h1 style={{ fontSize: 20, margin: 0, color: 'var(--text-main)' }}>{isMe ? '내 프로필' : '프로필'}</h1>
          </div>
          {isMe && (
            <button style={{ color: 'var(--text-main)', background: 'transparent', padding: 4, border: 'none', cursor: 'pointer' }}>
              <Settings size={22} />
            </button>
          )}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24 }}>
          {/* Circular Avatar */}
          <div style={{ 
            width: 76, height: 76, borderRadius: 38, 
            background: 'white', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, fontWeight: 800, color: 'var(--primary)',
            boxShadow: 'var(--shadow-md)', border: '4px solid white'
          }}>
            {profileData.name[0]}
          </div>
          
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ fontSize: 22, margin: 0, color: 'var(--text-main)' }}>{profileData.name}</h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>{profileData.userid}</span>
              {isMe && (
                <button 
                  onClick={handleCopyId}
                  style={{ background: 'rgba(255,255,255,0.6)', border: 'none', padding: '4px 8px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: 'var(--text-main)', cursor: 'pointer' }}
                >
                  {copied ? <><Check size={12} color="#0E9F6E" /> 복사됨</> : <><Copy size={12} /> ID 복사</>}
                </button>
              )}
            </div>

            <p style={{ fontSize: 13, color: 'var(--text-main)', marginTop: 8, opacity: 0.8, fontWeight: 500, lineHeight: 1.4 }}>
              {isMe ? '꾸준함으로 기적을 만드는 중 🌱' : (profileData.status || '오늘도 화이팅!')}
            </p>
          </div>
        </div>

        {/* Action Button for Others */}
        {!isMe && (
          <button 
            onClick={() => toggleFollow(profileData.userid)}
            style={{ 
              position: 'absolute', right: 20, bottom: 20,
              background: isFollowing ? 'white' : 'var(--text-main)', 
              color: isFollowing ? 'var(--text-main)' : 'white',
              border: isFollowing ? '1px solid var(--border)' : 'none',
              padding: '8px 20px', borderRadius: 20, fontSize: 14, fontWeight: 700,
              boxShadow: 'var(--shadow-sm)', cursor: 'pointer'
            }}
          >
            {isFollowing ? '팔로잉 상태' : '팔로우 하기'}
          </button>
        )}
      </div>

      {/* Floating Stats Card Overlay */}
      <div style={{ padding: '0 20px', marginTop: '-30px', position: 'relative', zIndex: 10 }}>
        <div className="card" style={{ 
          display: 'flex', justifyContent: 'space-around', alignItems: 'center', 
          padding: '20px 10px', background: 'white', boxShadow: 'var(--shadow-md)' 
        }}>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)' }}>{isMe ? profileData.followers : (profileData.followers || 12)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 }}>팔로워</div>
          </div>
          <div style={{ width: 1, height: 40, background: 'var(--border)' }}></div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)' }}>{isMe ? profileData.following : (profileData.following || 8)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 }}>팔로잉</div>
          </div>
          <div style={{ width: 1, height: 40, background: 'var(--border)' }}></div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Flame size={18} fill="var(--primary)" /> {profileData.streak}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 }}>연속 해냄</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ padding: '24px 20px 0' }}>
        
        {/* Achievements Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
          <h3 style={{ fontSize: 17, margin: 0 }}>업적 뱃지</h3>
          <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>전체보기</span>
        </div>
        
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 16, scrollbarWidth: 'none' }}>
          {MOCK_ACHIEVEMENTS.map(badge => (
            <div key={badge.id} style={{ minWidth: 84, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: badge.unlocked ? 1 : 0.4 }}>
              <div style={{ 
                width: 64, height: 64, borderRadius: 32, 
                background: badge.unlocked ? 'var(--secondary-light)' : '#F5F6F8',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, 
                boxShadow: badge.unlocked ? 'var(--shadow-sm)' : 'none', marginBottom: 8, 
                border: badge.unlocked ? '2px solid white' : 'none'
              }}>
                {badge.icon}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-main)', textAlign: 'center' }}>
                {badge.title}
              </span>
            </div>
          ))}
        </div>

        {/* Contents Tabs */}
        <div style={{ display: 'flex', marginTop: 16, borderBottom: '1px solid var(--border)' }}>
          <button 
            onClick={() => setActiveTab('goals')}
            style={{ 
              flex: 1, padding: '16px 0', background: 'transparent',
              fontSize: 15, fontWeight: activeTab === 'goals' ? 700 : 600, border: 'none',
              color: activeTab === 'goals' ? 'var(--text-main)' : 'var(--text-muted)',
              borderBottom: activeTab === 'goals' ? '2px solid var(--text-main)' : '2px solid transparent'
            }}
          >
            진행중인 목표
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            style={{ 
              flex: 1, padding: '16px 0', background: 'transparent',
              fontSize: 15, fontWeight: activeTab === 'history' ? 700 : 600, border: 'none',
              color: activeTab === 'history' ? 'var(--text-main)' : 'var(--text-muted)',
              borderBottom: activeTab === 'history' ? '2px solid var(--text-main)' : '2px solid transparent'
            }}
          >
            인증 피드 모아보기
          </button>
        </div>

        {/* Tab Content: Goals */}
        {activeTab === 'goals' && (
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
               <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>총 {displayGoals.length}개의 목표 진행중</span>
            </div>
            
            {displayGoals.map(goal => (
              <div key={goal.id} className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ 
                  width: 44, height: 44, borderRadius: 22, background: 'var(--primary-light)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' 
                }}>
                  <CategoryIcon category={goal.category} size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, background: '#F5F6F8', color: 'var(--text-muted)', padding: '2px 6px', borderRadius: 6, fontWeight: 700 }}>
                      {goal.category}
                    </span>
                    <span style={{ fontSize: 10, background: 'var(--secondary-light)', color: '#D68019', padding: '2px 6px', borderRadius: 6, fontWeight: 700 }}>
                      {goal.frequency === 'daily' ? '매일' : '기타'}
                    </span>
                  </div>
                  <h4 style={{ margin: 0, fontSize: 15, color: 'var(--text-main)', fontWeight: 600 }}>{goal.title}</h4>
                </div>
              </div>
            ))}

            {displayGoals.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <p>아직 생성한 목표가 없어요!</p>
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Verification History Grid */}
        {activeTab === 'history' && (
          <div style={{ marginTop: 24 }}>
            {userPosts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>
                <ImageIcon size={40} style={{ opacity: 0.2, margin: '0 auto 12px' }} />
                <p style={{ fontWeight: 600, fontSize: 14 }}>아직 작성한 인증 기록이 없어요.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {userPosts.map(post => (
                  <div key={post.id} onClick={() => navigate('/feed')} style={{ 
                    aspectRatio: '1', background: post.imageUrl ? 'transparent' : 'var(--primary-light)',
                    borderRadius: 12, overflow: 'hidden', position: 'relative', boxShadow: 'var(--shadow-sm)', cursor: 'pointer'
                  }}>
                    {post.imageUrl ? (
                      <img src={post.imageUrl} alt="인증샷" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--primary)' }}>
                        <ImageIcon size={24} style={{ opacity: 0.5, marginBottom: 4 }} />
                        <span style={{ fontSize: 10, fontWeight: 700 }}>{post.category}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Profile;
