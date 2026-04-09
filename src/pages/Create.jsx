import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CategoryIcon } from './Home';
import { useAppContext } from '../context/AppContext';

const CATEGORIES = ['운동', '식단', '공부', '자기개발'];
const FREQUENCIES = [
  { id: 'daily', label: '매일' },
  { id: '2days', label: '이틀에 한 번' },
  { id: 'weekly', label: '주 3회' },
  { id: 'custom', label: '사용자 지정' },
];
const DURATIONS = [
  { id: '7', label: '7일' },
  { id: '14', label: '14일' },
  { id: '30', label: '30일' },
  { id: 'custom', label: '직접 선택' },
];

const GOAL_FILTERS = {
  '운동': {
    '체중 감량': ['매일 30분 걷기', '주 4회 러닝하기', '주 5회 홈트하기'],
    '근성장': ['주 3회 헬스장 가기', '주 4회 웨이트 하기', '상체 운동 주 3회'],
    '규칙적인 운동': ['매일 스트레칭 10분', '주 3회 운동 인증하기', '매일 8천 보 걷기'],
    '체중 증량': ['단백질 쉐이크 먹고 홈트하기', '주 3회 웨이트 서킷'],
    '체력 향상': ['주말 등산하기', '계단으로만 다니기'],
    '자세 개선': ['1시간마다 기지개 켜기', '거북목 교정 스트레칭'],
    '유산소 강화': ['하루 1시간 자전거 타기', '주 2회 수영장 가기'],
    '유연성 향상': ['자기 전 요가 15분', '아침 기상 후 폼롤러 스트레칭']
  },
  '식단': {
    '식단 관리': ['하루 한 끼 샐러드 먹기', '단백질 60g 채우기'],
    '건강식 습관': ['아침에 과일 1개 먹기', '매일 물 2L 마시기'],
    '야식 줄이기': ['저녁 야식 안 먹기', '오후 8시 이후 금식'],
    '규칙적인 식사': ['매일 정해진 시간에 3끼 먹기', '아침밥 거르지 않기']
  },
  '공부': {
    '시험 준비': ['주 5회 문제집 풀기', '매일 오답노트 정리하기'],
    '언어 공부': ['매일 영어 단어 50개 암기', '외국어 뉴스 1개 읽기'],
    '꾸준한 습관': ['하루 2시간 공부하기', '퇴근 후 스터디 참석'],
    '집중력 향상': ['뽀모도로 타이머로 2시간 공부', '스마트폰 멀리 두고 책 읽기']
  },
  '자기개발': {
    '독서 습관': ['매일 책 20쪽 읽기', '출퇴근길 이북 읽기'],
    '일찍 자기': ['밤 12시 전에 자기', '스마트폰 11시 이후 금지'],
    '아침 루틴': ['하루 10분 명상하기', '매일 이불 개기'],
    '일기 쓰기': ['매일 감사일기 쓰기', '하루 3줄 요약 쓰기']
  }
};

const Create = () => {
  const { addGoal } = useAppContext();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Form State
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');

  const [frequency, setFrequency] = useState('daily');
  const [duration, setDuration] = useState('7');
  
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  
  const [prefTime, setPrefTime] = useState('');
  const [memo, setMemo] = useState('');
  
  const [specificData, setSpecificData] = useState({});

  useEffect(() => {
    if (category && GOAL_FILTERS[category]) {
      setSelectedFilter(Object.keys(GOAL_FILTERS[category])[0]);
      setTitle('');
    }
  }, [category]);

  const updateSpecific = (key, value) => {
    setSpecificData(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    let finalEndDate = endDate;
    if (duration !== 'custom') {
      const end = new Date(startDate);
      end.setDate(end.getDate() + parseInt(duration) - 1);
      finalEndDate = end.toISOString().split('T')[0];
    }
    
    addGoal({ 
      category, 
      title, 
      frequency, 
      duration, 
      startDate, 
      endDate: finalEndDate,
      prefTime,
      memo,
      specificData
    });
    navigate('/');
  };

  const handleNext = () => {
    if (step === 4) handleSubmit();
    else setStep(s => s + 1);
  };

  const isNextDisabled = () => {
    if (step === 1) return !category;
    if (step === 2) return !title.trim();
    if (step === 3) return (duration === 'custom' && !endDate) || !startDate;
    return false;
  };

  const inputStyle = { width: '100%', padding: '16px', fontSize: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', outline: 'none', marginBottom: 12, fontFamily: 'inherit' };
  const labelStyle = { display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text-main)', marginBottom: 8 };

  return (
    <div className="page-container animate-in" style={{ paddingBottom: 120 }}>
      {/* Progress */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 32, padding: '8px 0' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= step ? 'var(--primary)' : 'var(--border)', transition: 'background 0.3s' }}></div>
        ))}
      </div>

      {step === 1 && (
        <div className="animate-in">
          <h1 style={{ marginBottom: 8, fontSize: 26 }}>어떤 목표를<br/>시작할까요?</h1>
          <p style={{ marginBottom: 32 }}>달성하고 싶은 카테고리를 선택해주세요.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                onClick={() => setCategory(cat)}
                style={{ 
                  background: category === cat ? 'var(--primary-light)' : 'var(--surface)',
                  border: `2px solid ${category === cat ? 'var(--primary)' : 'transparent'}`,
                  borderRadius: 'var(--radius-lg)',
                  padding: '32px 16px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ color: category === cat ? 'var(--primary)' : 'var(--text-main)', transform: category === cat ? 'scale(1.2)' : 'scale(1)', transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                  <CategoryIcon category={cat} size={36} />
                </div>
                <span style={{ fontWeight: 600, color: category === cat ? 'var(--primary)' : 'var(--text-main)', fontSize: 16 }}>{cat}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-in">
          <h1 style={{ marginBottom: 8, fontSize: 26, letterSpacing: '-0.5px' }}>어떤 목적을 위해<br/>노력하시나요?</h1>
          <p style={{ marginBottom: 24, fontSize: 15, color: 'var(--text-muted)' }}>원하는 방향을 고르고, 구체적인 목표를 세워보세요.</p>
          
          {/* Broad Filter Chips */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 16, scrollbarWidth: 'none', marginBottom: 24, margin: '0 -20px', paddingLeft: 20, paddingRight: 20 }}>
            {Object.keys(GOAL_FILTERS[category] || {}).map(filter => (
              <button 
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                style={{ 
                  whiteSpace: 'nowrap',
                  padding: '10px 18px', 
                  borderRadius: 24, 
                  fontSize: 14, 
                  fontWeight: 700,
                  background: selectedFilter === filter ? 'var(--text-main)' : 'var(--surface)', 
                  color: selectedFilter === filter ? 'white' : 'var(--text-muted)', 
                  border: `1px solid ${selectedFilter === filter ? 'var(--text-main)' : 'var(--border)'}`, 
                  transition: 'all 0.2s',
                  boxShadow: selectedFilter === filter ? 'var(--shadow-sm)' : 'none'
                }}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Text Input for Custom Specific Goal */}
          <div className="animate-in">
            <span style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--text-main)', marginBottom: 12 }}>
              선택한 목적에 맞는 구체적인 실천 목표를 직접 적어보세요 ✍️
            </span>
            <input 
              type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 매일 오답노트 정리하기, 하루 2시간 공부하기"
              style={{ ...inputStyle, padding: '20px', fontSize: 18, border: `2px solid ${title.trim() ? 'var(--text-main)' : 'var(--primary)'}`, boxShadow: '0 4px 12px rgba(255,130,92,0.15)', marginBottom: title.trim() ? 24 : 8 }}
              autoFocus
            />

            {!title.trim() && (
              <div style={{ color: '#D6336C', fontSize: 13, fontWeight: 700, margin: '0 0 24px 4px', display: 'flex', alignItems: 'center', gap: 4, animation: 'fadeIn 0.2s' }}>
                <span>⚠️ 구체적인 실천 목표를 적어야 다음으로 이동할 수 있어요!</span>
              </div>
            )}

            {/* Inspiration tags based on selected filter */}
            {selectedFilter && GOAL_FILTERS[category]?.[selectedFilter] && (
              <div style={{ background: 'var(--primary-light)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--primary)', fontWeight: 800, marginBottom: 10 }}>이런 목표는 어때요? (참고용 ✨)</span>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 15, color: '#D68019', opacity: 0.9, lineHeight: 1.6, fontWeight: 700 }}>
                  {GOAL_FILTERS[category][selectedFilter].slice(0, 3).map(example => (
                    <li key={example} style={{ marginBottom: 4 }}>{example}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-in">
          <h1 style={{ marginBottom: 8, fontSize: 26 }}>진행 기간과<br/>주기를 설정할까요?</h1>
          <p style={{ marginBottom: 24 }}>꾸준히 달성할 수 있는 목표를 세워보세요.</p>
          
          <div style={{ marginBottom: 24 }}>
            <span style={labelStyle}>실천 주기</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {FREQUENCIES.map(freq => (
                <button 
                  key={freq.id} onClick={() => setFrequency(freq.id)}
                  style={{ padding: '14px', borderRadius: 'var(--radius-md)', fontWeight: 600, border: `1px solid ${frequency === freq.id ? 'var(--primary)' : 'var(--border)'}`, background: frequency === freq.id ? 'var(--primary-light)' : 'var(--surface)', color: frequency === freq.id ? 'var(--primary)' : 'var(--text-main)' }}
                >{freq.label}</button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <span style={labelStyle}>시작일</span>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ marginBottom: 24 }}>
            <span style={labelStyle}>도전 기간</span>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
              {DURATIONS.map(dur => (
                <button 
                  key={dur.id} onClick={() => setDuration(dur.id)}
                  style={{ whiteSpace: 'nowrap', padding: '10px 16px', borderRadius: 20, fontWeight: 600, border: `1px solid ${duration === dur.id ? 'var(--primary)' : 'var(--border)'}`, background: duration === dur.id ? 'var(--primary-light)' : 'var(--surface)', color: duration === dur.id ? 'var(--primary)' : 'var(--text-main)' }}
                >{dur.label}</button>
              ))}
            </div>
          </div>

          {duration === 'custom' && (
            <div className="animate-in">
              <span style={labelStyle}>종료일 (직접 선택)</span>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={inputStyle} min={startDate} />
            </div>
          )}
        </div>
      )}

      {step === 4 && (
        <div className="animate-in">
          <h1 style={{ marginBottom: 8, fontSize: 26 }}>마지막으로<br/>세부 사항을 채워요!</h1>
          <p style={{ marginBottom: 24 }}>더 구체적일수록 달성 확률이 올라가요.</p>
          
          {category === '운동' && (
            <div style={{ marginBottom: 20, padding: 16, background: 'var(--secondary-light)', borderRadius: 'var(--radius-md)' }}>
              <span style={{...labelStyle, color: '#0E9F6E'}}>운동 세부 설정</span>
              <input type="text" placeholder="운동 종류 (예: 조깅, 헬스)" value={specificData.type || ''} onChange={e => updateSpecific('type', e.target.value)} style={inputStyle} />
              <input type="text" placeholder="예상 소요 시간 (예: 30분)" value={specificData.time || ''} onChange={e => updateSpecific('time', e.target.value)} style={inputStyle} />
            </div>
          )}

          {category === '식단' && (
            <div style={{ marginBottom: 20, padding: 16, background: '#FFF3CD', borderRadius: 'var(--radius-md)' }}>
              <span style={{...labelStyle, color: '#856404'}}>식단 세부 설정</span>
              <input type="text" placeholder="식사 종류 (예: 아침, 점심, 저녁)" value={specificData.mealType || ''} onChange={e => updateSpecific('mealType', e.target.value)} style={inputStyle} />
            </div>
          )}

          {category === '공부' && (
            <div style={{ marginBottom: 20, padding: 16, background: '#D1ECF1', borderRadius: 'var(--radius-md)' }}>
              <span style={{...labelStyle, color: '#0C5460'}}>공부 세부 설정</span>
              <input type="text" placeholder="목표 공부 시간" value={specificData.studyTime || ''} onChange={e => updateSpecific('studyTime', e.target.value)} style={inputStyle} />
              <input type="text" placeholder="공부 내용" value={specificData.studyContent || ''} onChange={e => updateSpecific('studyContent', e.target.value)} style={inputStyle} />
            </div>
          )}

          {category === '자기개발' && (
            <div style={{ marginBottom: 20, padding: 16, background: '#E2E3E5', borderRadius: 'var(--radius-md)' }}>
              <span style={{...labelStyle, color: '#383D41'}}>자기개발 세부 설정</span>
              <input type="text" placeholder="루틴 설명" value={specificData.routine || ''} onChange={e => updateSpecific('routine', e.target.value)} style={inputStyle} />
            </div>
          )}

          <span style={labelStyle}>선호하는 인증 시간 (선택)</span>
          <input type="time" value={prefTime} onChange={e => setPrefTime(e.target.value)} style={inputStyle} />

          <span style={labelStyle}>나만의 다짐 / 메모 (선택)</span>
          <textarea 
            placeholder="자유롭게 목표 달성을 위한 다짐을 적어보세요." 
            value={memo} onChange={e => setMemo(e.target.value)} 
            style={{ ...inputStyle, minHeight: 100, resize: 'none' }} 
          />
        </div>
      )}

      <div style={{ position: 'fixed', bottom: 100, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '440px', padding: '0 20px', zIndex: 10 }}>
        <button 
          className="btn-primary" 
          onClick={handleNext}
          disabled={isNextDisabled()}
          style={{ opacity: isNextDisabled() ? 0.4 : 1, padding: '18px 24px', fontSize: 18 }}
        >
          {step === 4 ? '해냄! 만들기' : '다음으로'}
        </button>
      </div>
    </div>
  );
};

export default Create;
