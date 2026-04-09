import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Camera, X, CheckCircle, RefreshCcw, Image as ImageIcon, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const MOCK_FOOD_DB = [
  { id: 'f1', name: '닭가슴살', unit: '1조각 (100g)', kcal: 110, carbs: 0, protein: 23, fat: 1.5, emoji: '🐔' },
  { id: 'f2', name: '현미밥', unit: '1공기 (210g)', kcal: 320, carbs: 70, protein: 6, fat: 2, emoji: '🍚' },
  { id: 'f3', name: '고구마', unit: '1개 (150g)', kcal: 130, carbs: 30, protein: 2, fat: 0, emoji: '🍠' },
  { id: 'f4', name: '단백질 바', unit: '1개', kcal: 180, carbs: 14, protein: 15, fat: 6, emoji: '🍫' },
  { id: 'f5', name: '샐러드', unit: '1볼 (150g)', kcal: 30, carbs: 6, protein: 1, fat: 0, emoji: '🥗' },
  { id: 'f6', name: '바나나', unit: '1개 (100g)', kcal: 90, carbs: 23, protein: 1, fat: 0, emoji: '🍌' },
  { id: 'f7', name: '삶은계란', unit: '1개 (50g)', kcal: 70, carbs: 1, protein: 6, fat: 5, emoji: '🥚' },
  { id: 'f8', name: '프로틴 쉐이크', unit: '1잔', kcal: 150, carbs: 10, protein: 25, fat: 2, emoji: '🥛' }
];

const Verify = () => {
  const { id } = useParams();
  const { goals, verifyGoal, addPost } = useAppContext();
  const navigate = useNavigate();
  
  const goal = goals.find(g => g.id === parseInt(id));
  
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [text, setText] = useState('');
  
  // Study Specific States
  const [studyLogs, setStudyLogs] = useState([]);
  const [logInput, setLogInput] = useState('');

  // Diet Specific States
  const [dietItems, setDietItems] = useState([]); // [{ food: FoodItem, quantity: 1 }]
  
  // Real Photo Feature States
  const [capturedImage, setCapturedImage] = useState(null); // base64 string
  const [cameraActive, setCameraActive] = useState(false);
  
  const [isAIVerifying, setIsAIVerifying] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const isCameraGoal = goal && goal.category !== '공부';

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => setTime(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  if (!goal) return <div className="page-container">목표를 찾을 수 없습니다.</div>;

  // Diet Handlers
  const addDietItem = (food) => {
    const exists = dietItems.find(i => i.food.id === food.id);
    if (exists) {
      setDietItems(dietItems.map(i => i.food.id === food.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setDietItems([...dietItems, { food, quantity: 1 }]);
    }
  };

  const updateDietQuantity = (id, delta) => {
    setDietItems(dietItems.map(i => {
      if (i.food.id === id) {
        const newQ = i.quantity + delta;
        return newQ > 0 ? { ...i, quantity: newQ } : null;
      }
      return i;
    }).filter(Boolean));
  };

  const macros = dietItems.reduce((acc, curr) => {
    acc.kcal += curr.food.kcal * curr.quantity;
    acc.carbs += curr.food.carbs * curr.quantity;
    acc.protein += curr.food.protein * curr.quantity;
    acc.fat += curr.food.fat * curr.quantity;
    return acc;
  }, { kcal: 0, carbs: 0, protein: 0, fat: 0 });

  // Camera & Photo Handlers
  const startCamera = async () => {
    try {
      setCapturedImage(null);
      if (streamRef.current) stopCamera();
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 } } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      console.error("Camera access failed", err);
      alert("카메라 권한을 허용해 주세요.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const cw = videoRef.current.videoWidth;
    const ch = videoRef.current.videoHeight;
    canvasRef.current.width = cw;
    canvasRef.current.height = ch;
    const ctx = canvasRef.current.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, cw, ch);
    const dataUri = canvasRef.current.toDataURL('image/jpeg', 0.85); // Compress to save 85% qual
    
    setCapturedImage(dataUri);
    stopCamera();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setCapturedImage(evt.target.result);
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  // Submission
  const handleAIVerify = () => {
    stopCamera();
    setIsAIVerifying(true);
    setTimeout(() => {
      setIsAIVerifying(false);
      handleVerify();
    }, 2500);
  };

  const handleVerify = () => {
    verifyGoal(goal.id);
    
    let finalPostText = text || `${goal.title} 인증 완료!`;
    
    if (goal.category === '공부') {
      if (time > 0) finalPostText += `\n[타이머] ${formatTime(time)} 달성 ⏱️`;
      if (studyLogs.length > 0) finalPostText += '\n[📚 공부 기록]\n' + studyLogs.map(log => `✅ ${log}`).join('\n');
    }
    
    if (goal.category === '식단' && dietItems.length > 0) {
      finalPostText += '\n[🍽️ 식단 기록]\n' + dietItems.map(i => `✅ ${i.food.name} ${i.quantity}개`).join('\n');
      finalPostText += `\n총 ${Math.round(macros.kcal)}kcal (탄:${Math.round(macros.carbs)}g / 단:${Math.round(macros.protein)}g / 지:${Math.round(macros.fat)}g)`;
    }

    addPost({
      category: goal.category,
      title: goal.title,
      text: finalPostText,
      imageUrl: capturedImage, // Pass the real captured Base64 image
      tag: goal.frequency === 'daily' ? '매일' : '주기적'
    });
    
    setShowCelebration(true);
    setTimeout(() => {
      navigate('/');
    }, 2800);
  };

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  // For study, photo is optional. For others, it's strictly required
  const isSubmitDisabled = () => {
    if (isCameraGoal && !capturedImage) return true;
    if (goal.category === '공부' && studyLogs.length === 0) return true;
    if (goal.category === '식단' && dietItems.length === 0) return true;
    if (!text.trim() && (goal.category === '운동' || goal.category === '자기개발')) return true;
    return false;
  };

  const PhotoCaptureBlock = () => (
    <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-md)', padding: '24px 20px', marginBottom: 24, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
      <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>프루프 사진 {goal.category === '공부' ? '(선택)' : '(필수)'} 📸</span>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <button 
          onClick={startCamera} 
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px', background: 'var(--secondary-light)', borderRadius: 'var(--radius-md)', color: 'var(--text-main)', fontWeight: 700, border: '1px solid var(--border)', cursor: 'pointer' }}
        >
          <Camera size={20} color="var(--primary)" /> 사진 촬영
        </button>
        <button 
          onClick={() => fileInputRef.current?.click()} 
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px', background: 'var(--secondary-light)', borderRadius: 'var(--radius-md)', color: 'var(--text-main)', fontWeight: 700, border: '1px solid var(--border)', cursor: 'pointer' }}
        >
          <ImageIcon size={20} color="var(--primary)" /> 앨범 업로드
        </button>
        <input 
          type="file" accept="image/*" ref={fileInputRef} onChange={handleFileUpload} 
          style={{ display: 'none' }} 
        />
      </div>

      {cameraActive && !capturedImage && (
        <div style={{ width: '100%', aspectRatio: '3/4', background: '#000', borderRadius: 'var(--radius-lg)', position: 'relative', overflow: 'hidden', marginBottom: 12 }}>
          <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', bottom: 20, left: 0, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <button 
              onClick={takePhoto}
              style={{ width: 72, height: 72, borderRadius: 36, background: 'rgba(255,255,255,0.4)', border: '4px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <div style={{ width: 54, height: 54, borderRadius: 27, background: 'white' }}></div>
            </button>
          </div>
          <button onClick={stopCamera} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>
      )}

      {capturedImage && (
        <div style={{ width: '100%', aspectRatio: '3/4', borderRadius: 'var(--radius-lg)', position: 'relative', overflow: 'hidden', border: '2px solid var(--primary)' }}>
          <img src={capturedImage} alt="Captured proof" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <button onClick={() => setCapturedImage(null)} style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(255,255,255,0.9)', color: 'var(--text-main)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-md)' }}>
            <Trash2 size={20} color="#D6336C" />
          </button>
          <div style={{ position: 'absolute', bottom: 12, left: 12, background: 'var(--primary)', color: 'white', padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle size={14} /> 첨부 완료
          </div>
        </div>
      )}

      {/* Hidden canvas for image capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );

  // Status Views (AI, Celebration)
  if (isAIVerifying) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(255,255,255,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} className="animate-in">
        <div style={{ background: 'var(--primary-light)', padding: 24, borderRadius: 32, marginBottom: 24, boxShadow: '0 0 40px rgba(255, 139, 167, 0.3)' }}>
          <RefreshCcw size={48} className="spin" color="var(--primary)" />
        </div>
        <h2 style={{ margin: '0 0 8px 0', fontSize: 20, color: 'var(--text-main)', letterSpacing: '-0.3px' }}>AI가 인증을 점검 중이에요 👀</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 500 }}>제출하신 내용이 목표에 잘 맞는지 분석하고 있어요...</p>
        <style>{`.spin { animation: spin 1.5s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (showCelebration) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'var(--primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white' }} className="animate-in">
        <div style={{ fontSize: 100, marginBottom: 20, animation: 'bounce 1s infinite' }}>🎉</div>
        <h1 style={{ fontSize: 36, margin: '0 0 10px 0', letterSpacing: '-1px' }}>해냄!</h1>
        <p style={{ fontSize: 18, opacity: 0.9, fontWeight: 500 }}>목표를 달성하고 보상을 획득했어요</p>
        <div style={{ marginTop: 40, background: 'rgba(255,255,255,0.2)', padding: '12px 24px', borderRadius: 30, display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle size={24} color="white" /> 
          <span style={{ fontWeight: 700 }}>인증글이 커뮤니티에 공유되었습니다</span>
        </div>
      </div>
    );
  }

  // --- Main Render Layout ---
  return (
    <div className="page-container animate-in" style={{ paddingBottom: 110, zIndex: 200, background: '#F8F9FA' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, padding: '8px 0' }}>
        <button onClick={() => navigate(-1)} style={{ padding: 8, margin: -8, border: 'none', background: 'transparent', cursor: 'pointer' }}><X size={28} /></button>
        <h1 style={{ margin: 0, fontSize: 22 }}>해냄 인증하기</h1>
      </div>

      <div style={{ background: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-md)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🎯</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>오늘의 {goal.category} 인증 미션</div>
          <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: 18 }}>{goal.title}</div>
        </div>
      </div>

      {/* Diet Category UI */}
      {goal.category === '식단' && (
        <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-md)', marginBottom: 24, padding: '24px 20px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 16, color: 'var(--text-main)' }}>오늘 먹은 식단 추가 🍽️</div>
          
          {/* Macro Summary */}
          {dietItems.length > 0 && (
            <div style={{ padding: '16px', background: 'var(--primary-light)', borderRadius: 16, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: 14 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>계산된 총 섭취량</span>
                <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.5px' }}>{Math.round(macros.kcal)} <span style={{fontSize: 14, fontWeight: 700}}>kcal</span></span>
              </div>
              
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, fontWeight: 700, color: '#D6336C' }}>
                    <span>탄수화물</span><span>{Math.round(macros.carbs)}g</span>
                  </div>
                  <div style={{ width: '100%', height: 6, background: 'rgba(214, 51, 108, 0.2)', borderRadius: 3, overflow: 'hidden' }}><div style={{ width: `${Math.min(100, macros.carbs/3)}%`, height: '100%', background: '#D6336C' }}></div></div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, fontWeight: 700, color: '#0E9F6E' }}>
                    <span>단백질</span><span>{Math.round(macros.protein)}g</span>
                  </div>
                  <div style={{ width: '100%', height: 6, background: 'rgba(14, 159, 110, 0.2)', borderRadius: 3, overflow: 'hidden' }}><div style={{ width: `${Math.min(100, macros.protein*1.5)}%`, height: '100%', background: '#0E9F6E' }}></div></div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, fontWeight: 700, color: '#D68019' }}>
                    <span>지방</span><span>{Math.round(macros.fat)}g</span>
                  </div>
                  <div style={{ width: '100%', height: 6, background: 'rgba(214, 128, 25, 0.2)', borderRadius: 3, overflow: 'hidden' }}><div style={{ width: `${Math.min(100, macros.fat*2)}%`, height: '100%', background: '#D68019' }}></div></div>
                </div>
              </div>
            </div>
          )}

          {/* Selected Items */}
          {dietItems.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              {dietItems.map(item => (
                <div key={item.food.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F8F9FA', padding: '12px 16px', borderRadius: 16, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ fontSize: 24 }}>{item.food.emoji}</div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)', marginBottom: 2 }}>{item.food.name}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>{item.food.unit} · <span style={{color: 'var(--primary)'}}>{item.food.kcal}kcal</span></div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'white', padding: '4px 6px', borderRadius: 20, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
                    <button onClick={() => updateDietQuantity(item.food.id, -1)} style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 13, background: '#F3F4F6', border: 'none', fontWeight: 600 }}>-</button>
                    <span style={{ fontSize: 15, fontWeight: 800, width: 16, textAlign: 'center', color: 'var(--primary)' }}>{item.quantity}</span>
                    <button onClick={() => updateDietQuantity(item.food.id, 1)} style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 13, background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 600 }}>+</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Food Selector (Chips) */}
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12 }}>간편 추가하기 (터치!)</div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'none', margin: '0 -20px', paddingLeft: 20, paddingRight: 20 }}>
            {MOCK_FOOD_DB.map(food => (
              <button 
                key={food.id}
                onClick={() => addDietItem(food)}
                style={{ whiteSpace: 'nowrap', padding: '10px 16px', borderRadius: 24, background: 'white', border: '1px solid var(--border)', fontSize: 14, fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 6, boxShadow: 'var(--shadow-sm)' }}
              >
                {food.emoji} {food.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Study Category UI */}
      {goal.category === '공부' && (
        <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-md)', marginBottom: 24, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', overflow: 'hidden' }}>
          <div style={{ padding: '32px 20px', textAlign: 'center', background: 'var(--primary-light)' }}>
            <div style={{ fontSize: 64, fontWeight: 800, fontFamily: 'monospace', color: 'var(--primary)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-2px', textShadow: '0 2px 8px rgba(255, 139, 167, 0.2)' }}>
              {formatTime(time)}
            </div>
            <button 
              onClick={() => setIsRunning(!isRunning)}
              style={{ width: 'auto', marginTop: 16, borderRadius: 100, padding: '12px 32px', fontSize: 15, fontWeight: 700, boxShadow: 'var(--shadow-sm)', background: isRunning ? 'white' : 'var(--primary)', color: isRunning ? 'var(--text-main)' : 'white', border: isRunning ? '1px solid var(--border)' : 'none' }}
            >
              {isRunning ? '⏸️ 일시정지' : (time === 0 ? '▶️ 공부 시작하기' : '▶️ 이어서 하기')}
            </button>
          </div>

          <div style={{ padding: '20px' }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>내 공부 일지 📝</div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {studyLogs.map((log, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#F5F6F8', padding: '12px 16px', borderRadius: 12 }}>
                  <div style={{ color: 'var(--primary)' }}><CheckCircle size={18} fill="var(--primary-light)" /></div>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-main)', flex: 1 }}>{log}</span>
                  <button onClick={() => setStudyLogs(studyLogs.filter((_, i) => i !== idx))} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', padding: 0 }}><X size={16} /></button>
                </div>
              ))}
              {studyLogs.length === 0 && (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '10px 0', background: '#F8F9FA', borderRadius: 12 }}>아직 남긴 진도 기록이 없어요.</div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <input 
                type="text" value={logInput} onChange={e => setLogInput(e.target.value)}
                placeholder="어떤 공부를 했나요? (예: 수학 1단원)"
                onKeyDown={(e) => { if (e.key === 'Enter' && logInput.trim()) { setStudyLogs([...studyLogs, logInput.trim()]); setLogInput(''); } }}
                style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border)', fontSize: 14, background: '#F8F9FA', outline: 'none', border: '1px solid var(--border)' }}
              />
              <button 
                onClick={() => { if(logInput.trim()) { setStudyLogs([...studyLogs, logInput.trim()]); setLogInput(''); } }}
                style={{ background: 'var(--text-main)', color: 'white', padding: '0 16px', borderRadius: 12, fontWeight: 600, border: 'none' }}
              >추가</button>
            </div>
          </div>
        </div>
      )}

      {/* The Unified Photo Capture Block */}
      <PhotoCaptureBlock />

      <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-md)', padding: '24px 20px', marginBottom: 24, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
        <span style={{ display: 'block', fontSize: 16, fontWeight: 800, color: 'var(--text-main)', marginBottom: 8 }}>오늘의 단상 및 설명 ✍️</span>
        <textarea 
          placeholder="인증할 내용이나 느낀점을 솔직하게 기록해보세요."
          value={text}
          onChange={e => setText(e.target.value)}
          style={{ width: '100%', height: 100, padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', outline: 'none', background: '#F8F9FA', resize: 'none', fontSize: 15, fontFamily: 'inherit', lineHeight: 1.5 }}
        />
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '440px', padding: '20px', background: 'linear-gradient(to top, var(--background) 70%, transparent)', zIndex: 10 }}>
        <button 
          className="btn-primary" 
          onClick={handleAIVerify}
          disabled={isSubmitDisabled()}
          style={{ opacity: isSubmitDisabled() ? 0.4 : 1, padding: '20px 24px', fontSize: 18, boxShadow: '0 8px 24px rgba(255, 139, 167, 0.4)' }}
        >
          인증 완료하기
        </button>
      </div>

    </div>
  );
};

export default Verify;
