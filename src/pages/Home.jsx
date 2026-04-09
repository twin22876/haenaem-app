import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, CheckCircle2, Apple, Dumbbell, BookOpen, Sparkles, MoreVertical, Archive, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const CategoryIcon = ({ category, size = 20 }) => {
  switch (category) {
    case '운동': return <Dumbbell size={size} />;
    case '식단': return <Apple size={size} />;
    case '공부': return <BookOpen size={size} />;
    default: return <Sparkles size={size} />;
  }
};

const Home = () => {
  const { user, goals, deleteGoal, hideGoal, posts, deletePost } = useAppContext();
  const navigate = useNavigate();
  
  const [menuOpenId, setMenuOpenId] = useState(null);

  const activeGoals = goals.filter(g => !g.isHidden);
  const pendingGoalsCount = activeGoals.filter(g => !g.verifiedToday).length;

  const handleHide = (id) => {
    if(window.confirm('이 목표를 숨길까요? (홈 화면에서만 보이지 않게 됩니다)')) {
      hideGoal(id);
      setMenuOpenId(null);
    }
  };

  const handleDelete = (goal) => {
    if(window.confirm(`'${goal.title}' 목표를 완전히 삭제할까요?`)) {
      if(window.confirm('이 목표와 관련된 내 피드 인증글도 모두 함께 삭제할까요?')) {
        // Find and delete related posts
        const relatedPosts = posts.filter(p => p.user === user.name && p.title.includes(goal.title));
        relatedPosts.forEach(p => deletePost(p.id));
      }
      deleteGoal(goal.id);
      setMenuOpenId(null);
    }
  };

  return (
    <div className="page-container animate-in" style={{ paddingBottom: 110 }}>
      {/* Background layer click to close menu */}
      {menuOpenId && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setMenuOpenId(null)} />
      )}

      <div className="header" style={{ marginBottom: 20, padding: '8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, color: 'var(--text-main)', letterSpacing: '-0.5px', margin: 0 }}>
            안녕하세요, <span style={{ color: 'var(--primary)' }}>{user.name}</span>님!
          </h1>
          <p style={{ marginTop: 6, marginBottom: 0, fontSize: 15, color: 'var(--text-muted)' }}>오늘도 힘차게 해냄해볼까요? 💪</p>
        </div>
        <div style={{ 
          background: 'var(--primary-light)', 
          color: 'var(--primary)', 
          padding: '8px 16px', 
          borderRadius: 'var(--radius-pill)', 
          display: 'flex', 
          alignItems: 'center', 
          gap: 6, 
          fontWeight: 800,
          boxShadow: 'var(--shadow-sm)'
        }}>
          <Flame size={20} fill="var(--primary)" color="var(--primary)" />
          {user.streak}일 연속
        </div>
      </div>

      <div className="card" style={{ marginBottom: 28, padding: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, margin: 0 }}>이번 주 진행률</h2>
          <span style={{ fontSize: 13, background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 10px', borderRadius: 'var(--radius-pill)', fontWeight: 700 }}>4/7일 달성</span>
        </div>
        <div style={{ height: 12, background: 'var(--border)', borderRadius: 6, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '57%', background: 'var(--primary)', borderRadius: 6 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
          <span>월</span><span>화</span><span style={{ color: 'var(--primary)' }}>수</span><span>목</span><span>금</span><span>토</span><span>일</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, margin: 0 }}>진행중인 목표</h2>
        <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>남은 인증 {pendingGoalsCount}개</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {activeGoals.map(goal => (
          <div key={goal.id} className="card" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            padding: '20px', 
            gap: 16,
            opacity: goal.verifiedToday ? 0.7 : 1,
            position: 'relative'
          }}>
            <div style={{ 
              width: 48, 
              height: 48, 
              borderRadius: 24, 
              background: goal.verifiedToday ? 'var(--secondary-light)' : '#F0F0F0', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: goal.verifiedToday ? '#0E9F6E' : 'var(--text-muted)' 
            }}>
              <CategoryIcon category={goal.category} size={24} />
            </div>
            
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="badge" style={{ padding: '4px 10px', fontSize: 11 }}>{goal.category}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                    {goal.frequency === 'daily' ? '매일' : (goal.frequency === '2days' ? '이틀에 한 번' : (goal.frequency === 'weekly' ? '주 3회' : '사용자 지정'))}
                  </span>
                  {goal.endDate && (
                    <span style={{ fontSize: 11, background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                      {Math.ceil((new Date(goal.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) > 0 
                        ? `D-${Math.ceil((new Date(goal.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))}` 
                        : 'D-Day'}
                    </span>
                  )}
                </div>
                
                <div style={{ position: 'relative', zIndex: 20 }}>
                  <button 
                    onClick={() => setMenuOpenId(menuOpenId === goal.id ? null : goal.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <MoreVertical size={18} />
                  </button>

                  {menuOpenId === goal.id && (
                    <div className="animate-in" style={{ position: 'absolute', top: 24, right: 0, background: 'white', border: '1px solid var(--border)', borderRadius: 12, boxShadow: 'var(--shadow-md)', minWidth: 160, overflow: 'hidden' }}>
                      <button 
                        onClick={() => handleHide(goal.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '12px 16px', background: 'white', border: 'none', borderBottom: '1px solid var(--border)', fontSize: 14, fontWeight: 600, color: 'var(--text-main)', textAlign: 'left', cursor: 'pointer' }}
                      >
                        <Archive size={16} /> 목록에서 숨기기
                      </button>
                      <button 
                        onClick={() => handleDelete(goal)}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '12px 16px', background: 'white', border: 'none', fontSize: 14, fontWeight: 600, color: '#D6336C', textAlign: 'left', cursor: 'pointer' }}
                      >
                        <Trash2 size={16} /> 완전히 삭제하기
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <h3 style={{ 
                margin: 0, 
                fontSize: 17,
                color: goal.verifiedToday ? 'var(--text-muted)' : 'var(--text-main)', 
                textDecoration: goal.verifiedToday ? 'line-through' : 'none' 
              }}>
                {goal.title}
              </h3>
            </div>

            {goal.verifiedToday ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#0E9F6E' }}>
                <CheckCircle2 size={32} fill="var(--secondary-light)" />
                <span style={{ fontSize: 11, marginTop: 4, fontWeight: 700 }}>완료</span>
              </div>
            ) : (
              <button 
                className="btn-primary" 
                style={{ padding: '10px 18px', width: 'auto', fontSize: 14, borderRadius: 14, boxShadow: 'none' }}
                onClick={() => navigate(`/verify/${goal.id}`)}
              >
                인증하기
              </button>
            )}
          </div>
        ))}

        {activeGoals.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            <Sparkles size={40} style={{ opacity: 0.3, margin: '0 auto 12px' }} />
            <p style={{ margin: 0, lineHeight: 1.6 }}>진행 중인 목표가 없습니다.<br/><strong style={{color: 'var(--text-main)'}}>+</strong> 버튼을 눌러 새 목표를 만들어보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
