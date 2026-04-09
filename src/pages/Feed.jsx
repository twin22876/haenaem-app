import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Send, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { CategoryIcon } from './Home';

const PostCard = ({ post, onLike, onComment, onDelete, currentUser }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const navigate = useNavigate();

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(post.id, commentText);
    setCommentText('');
    setShowComments(true);
  };

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-lg)', margin: 0, border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)', backgroundColor: 'var(--surface)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '16px', gap: 12 }}>
        <div 
          onClick={() => navigate(`/profile/${post.userid}`)}
          style={{ width: 44, height: 44, borderRadius: 22, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D6336C', fontWeight: 'bold', fontSize: 16, cursor: 'pointer', border: '2px solid white', boxShadow: 'var(--shadow-sm)' }}
        >
          {post.user.charAt(0)}
        </div>
        <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate(`/profile/${post.userid}`)}>
          <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
            {post.user}
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{post.userid}</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{post.date} · {post.tag}</div>
        </div>
        <div className="badge" style={{ padding: '6px 12px', fontSize: 12, display: 'flex', gap: 6, alignItems: 'center', background: '#F8F9FA', color: 'var(--text-main)', border: '1px solid var(--border)', fontWeight: 600 }}>
          <CategoryIcon category={post.category} size={14} />
          {post.category}
        </div>
        {currentUser === post.user && (
          <button 
            onClick={() => {
              if (window.confirm("이 게시물을 삭제할까요?")) {
                onDelete(post.id);
              }
            }}
            style={{ padding: '4px', color: 'var(--text-muted)', marginLeft: '-4px' }}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Content Image Section */}
      {post.imageUrl ? (
        <img 
          src={post.imageUrl} 
          alt="인증 사진" 
          style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block', background: '#F0F0F0' }} 
        />
      ) : (
        post.category !== '공부' && (
          <div style={{ width: '100%', aspectRatio: '4/3', background: '#F8F9FA', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: 12, borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
            <div style={{ padding: 16, background: 'var(--surface)', borderRadius: 40, boxShadow: 'var(--shadow-sm)' }}>
              <span style={{ fontSize: 24 }}>📸</span>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>아직 인증 사진이 없어요</div>
          </div>
        )
      )}

      {/* Footer */}
      <div style={{ padding: '16px 16px 0 16px' }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
          <button 
            onClick={() => onLike(post.id)} 
            style={{ display: 'flex', alignItems: 'center', gap: 6, color: post.isLiked ? '#D6336C' : 'var(--text-main)', transition: 'all 0.2s', padding: '6px 12px', background: post.isLiked ? 'var(--primary-light)' : '#F0F0F0', borderRadius: 20 }}
          >
            <Heart size={20} color={post.isLiked ? '#D6336C' : 'var(--text-main)'} fill={post.isLiked ? '#D6336C' : 'transparent'} /> 
            <span style={{ fontWeight: 600, fontSize: 14 }}>{post.likes}</span>
          </button>
          <button 
            onClick={() => setShowComments(!showComments)} 
            style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-main)', padding: '6px 12px', background: '#F0F0F0', borderRadius: 20 }}
          >
            <MessageCircle size={20} color="var(--text-main)" /> 
            <span style={{ fontWeight: 600, fontSize: 14 }}>{post.comments ? post.comments.length : 0}</span>
          </button>
        </div>
        <div style={{ marginBottom: 4 }}>
          <span style={{ fontWeight: 700, fontSize: 15 }}>{post.title}</span>
        </div>
        <div style={{ color: 'var(--text-main)', fontSize: 14, margin: '0 0 16px 0', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
          <span style={{ fontWeight: 700, marginRight: 8, display: 'block', marginBottom: 4 }}>{post.user}</span>
          <span style={{ color: 'var(--text-muted)' }}>{post.text}</span>
        </div>
      </div>

      {/* Comments Section */}
      <div style={{ background: '#F8F9FA', borderTop: '1px solid var(--border)', padding: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: post.comments && post.comments.length > 0 ? 16 : 0 }}>
          {(showComments ? (post.comments || []) : (post.comments || []).slice(-1)).map(c => (
            <div key={c.id} style={{ fontSize: 13, lineHeight: 1.4, display: 'flex', gap: 6 }}>
              <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{c.user}</span>
              <span style={{ color: 'var(--text-main)' }}>{c.text}</span>
            </div>
          ))}
          {!showComments && post.comments && post.comments.length > 1 && (
            <button onClick={() => setShowComments(true)} style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'left', fontWeight: 600 }}>
              댓글 {post.comments.length}개 모두 보기
            </button>
          )}
        </div>
        
        <form onSubmit={handleCommentSubmit} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D6336C', fontWeight: 'bold', fontSize: 11 }}>
            나
          </div>
          <input 
            type="text" 
            placeholder="따뜻한 댓글을 남겨주세요..." 
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            style={{ flex: 1, padding: '10px 14px', borderRadius: 20, border: '1px solid var(--border)', outline: 'none', fontSize: 13, background: 'var(--surface)', fontFamily: 'inherit' }}
          />
          <button type="submit" disabled={!commentText.trim()} style={{ color: commentText.trim() ? 'var(--primary)' : 'var(--text-muted)', padding: '8px', transition: 'color 0.2s' }}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

const Feed = () => {
  const { posts, toggleLike, addComment, deletePost, user } = useAppContext();

  return (
    <div className="page-container animate-in" style={{ padding: '24px 0 90px 0' }}>
      <div className="header" style={{ marginBottom: 16, padding: '8px 20px' }}>
        <h1 style={{ fontSize: 22 }}>커뮤니티 피드</h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '0 20px' }}>
        {posts.map(post => (
          <PostCard 
            key={post.id} 
            post={post} 
            onLike={toggleLike} 
            onComment={addComment} 
            onDelete={deletePost}
            currentUser={user.name}
          />
        ))}
      </div>
    </div>
  );
};

export default Feed;
