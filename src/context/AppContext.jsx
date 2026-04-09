import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const loadState = (key, defaultState) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultState;
    } catch {
      return defaultState;
    }
  };

  const [user, setUser] = useState(() => loadState('haenaem_user', {
    userid: '@haenaem_main',
    name: '해내미',
    streak: 3,
    completedCount: 12,
  }));

  const [globalUsers] = useState([
    { userid: '@sporty_kim', name: '운동장', streak: 45, status: '오늘도 런닝', recentGoal: '매일 30분 달리기', verifiedToday: true, category: '운동', followers: 124, following: 80 },
    { userid: '@health_man', name: '건강맨', streak: 12, status: '클린 식단 유지', recentGoal: '건강한 점심 샐러드', verifiedToday: true, category: '식단', followers: 89, following: 40 },
    { userid: '@god_life', name: '갓생살자', streak: 120, status: '알고리즘 뽀개기', recentGoal: '알고리즘 코테 준비', verifiedToday: false, category: '공부', followers: 450, following: 200 },
    { userid: '@morning_bird', name: '부지런한새', streak: 22, status: '새벽 6시 기상 수련', recentGoal: '새벽 6시 기상', verifiedToday: false, category: '자기개발', followers: 200, following: 100 },
    { userid: '@diet_pro', name: '다이어터', streak: 5, status: '올해는 바프 찍는다', recentGoal: '야식 안 먹기', verifiedToday: true, category: '식단', followers: 56, following: 88 },
    { userid: '@study_hard', name: '열공러', streak: 18, status: '토익 만점 가보자고', recentGoal: '토익 리스닝 1회', verifiedToday: false, category: '공부', followers: 140, following: 140 },
  ]);

  const [followingIds, setFollowingIds] = useState(() => loadState('haenaem_following', ['@sporty_kim', '@god_life']));

  const [goals, setGoals] = useState(() => loadState('haenaem_goals', [
    { id: 1, category: '운동', title: '매일 30분 걷기', frequency: 'daily', verifiedToday: false, isHidden: false },
    { id: 2, category: '식단', title: '아침 사과 먹기', frequency: 'daily', verifiedToday: true, isHidden: false },
    { id: 3, category: '공부', title: '영어 단어 50개 암기', frequency: 'daily', verifiedToday: false, isHidden: false },
  ]));

  const [posts, setPosts] = useState(() => loadState('haenaem_posts', [
    { id: 1, userid: '@sporty_kim', user: '운동장', category: '운동', title: '아침 러닝 3km', imageUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&fit=crop', text: '오늘도 상쾌하게 오운완! 💪', likes: 24, isLiked: false, comments: [], date: '10분 전' },
    { id: 2, userid: '@health_man', user: '건강맨', category: '식단', title: '건강한 점심 샐러드', imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&fit=crop', text: '연어 아보카도 샐러드 대존맛 🥗', likes: 18, isLiked: true, comments: [], date: '1시간 전' },
    { id: 3, userid: '@god_life', user: '갓생살자', category: '공부', title: '알고리즘 코테 준비', imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&fit=crop', text: '오늘도 집중해서 2시간 달성! 📚', likes: 42, isLiked: false, comments: [], date: '3시간 전' },
    { id: 4, userid: '@haenaem_main', user: '해내미', category: '자기개발', title: '하루 10분 독서', imageUrl: null, text: '오늘은 자기 전에 짧게 읽고 잡니다 😴', likes: 8, isLiked: false, comments: [], date: '5시간 전' },
  ]));

  const [isOnboarded, setIsOnboarded] = useState(() => loadState('haenaem_onboarded', false));
  const [isAuthenticated, setIsAuthenticated] = useState(() => loadState('haenaem_auth', false));

  const completeOnboarding = () => { setIsOnboarded(true); localStorage.setItem('haenaem_onboarded', 'true'); };
  const login = () => { setIsAuthenticated(true); localStorage.setItem('haenaem_auth', 'true'); };
  const logout = () => { setIsAuthenticated(false); localStorage.setItem('haenaem_auth', 'false'); };

  const toggleFollow = (targetId) => {
    setFollowingIds(prev => {
      const next = prev.includes(targetId) ? prev.filter(id => id !== targetId) : [...prev, targetId];
      localStorage.setItem('haenaem_following', JSON.stringify(next));
      return next;
    });
  };

  const getUserProfile = (queryId) => {
    if (queryId === user.userid) {
      return { ...user, isMe: true, following: followingIds.length, followers: 15 };
    }
    const found = globalUsers.find(u => u.userid === queryId);
    if (found) {
      return { ...found, isMe: false, isFollowed: followingIds.includes(found.userid) };
    }
    return null;
  };

  useEffect(() => { localStorage.setItem('haenaem_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('haenaem_goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('haenaem_posts', JSON.stringify(posts)); }, [posts]);

  const verifyGoal = (id) => {
    setGoals(goals.map(g => g.id === parseInt(id) ? { ...g, verifiedToday: true } : g));
    setUser(prev => ({ ...prev, completedCount: prev.completedCount + 1 }));
  };

  const addGoal = (newGoal) => { setGoals([...goals, { ...newGoal, id: Date.now(), verifiedToday: false, isHidden: false }]); };
  const updateGoal = (id, updates) => { setGoals(goals.map(g => g.id === parseInt(id) ? { ...g, ...updates } : g)); };
  const hideGoal = (id) => { setGoals(goals.map(g => g.id === parseInt(id) ? { ...g, isHidden: true } : g)); };
  const deleteGoal = (id) => { setGoals(goals.filter(g => g.id !== parseInt(id))); };

  const addPost = (newPost) => {
    setPosts([{ ...newPost, id: Date.now(), userid: user.userid, user: user.name, likes: 0, isLiked: false, comments: [], date: '방금 전' }, ...posts]);
  };

  const toggleLike = (postId) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p));
  };

  const addComment = (postId, commentText) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, comments: [...(p.comments || []), { id: Date.now(), user: user.name, text: commentText }] } : p));
  };

  const deletePost = (postId) => { setPosts(posts.filter(p => p.id !== postId)); };

  return (
    <AppContext.Provider value={{ 
      user, setUser, 
      goals, verifyGoal, addGoal, updateGoal, hideGoal, deleteGoal, 
      posts, addPost, toggleLike, addComment, deletePost,
      globalUsers, followingIds, toggleFollow, getUserProfile,
      isOnboarded, completeOnboarding, isAuthenticated, login, logout 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
