import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Target, Camera, Users } from 'lucide-react';

const Onboarding = () => {
  const [step, setStep] = useState(0);
  const { completeOnboarding } = useAppContext();

  const slides = [
    { icon: <Target size={60} color="var(--primary)" />, title: '목표를 설정해요', desc: '매일 실천할 수 있는\n작은 목표를 만들어보세요.' },
    { icon: <Camera size={60} color="var(--primary)" />, title: '인증하고 기록해요', desc: '사진으로 오늘의 실천을\n생생하게 남겨보세요.' },
    { icon: <Users size={60} color="var(--primary)" />, title: '함께 꾸준함을 만들어요', desc: '친구들과 함께 응원하며\n더 오래 지속해보세요.' },
  ];

  return (
    <div className="page-container" style={{ background: 'var(--background)', alignItems: 'center', justifyContent: 'center', textAlign: 'center', zIndex: 1000, position: 'absolute', inset: 0, paddingBottom: 40, paddingTop: 60 }}>
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%', maxWidth: 400 }}>
         {slides.map((slide, i) => (
           <div 
             key={i} 
             className="animate-in" 
             style={{ display: i === step ? 'flex' : 'none', flexDirection: 'column', alignItems: 'center' }}
           >
              <div style={{ width: 140, height: 140, borderRadius: 70, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 40 }}>
                {slide.icon}
              </div>
              <h1 style={{ fontSize: 26, marginBottom: 16, color: 'var(--text-main)' }}>{slide.title}</h1>
              <p style={{ fontSize: 16, color: 'var(--text-muted)', whiteSpace: 'pre-line', lineHeight: 1.5 }}>{slide.desc}</p>
           </div>
         ))}
      </div>
      
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 32, alignItems: 'center', maxWidth: 400 }}>
         <div style={{ display: 'flex', gap: 8 }}>
           {[0, 1, 2].map(i => (
             <div key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, background: i === step ? 'var(--primary)' : 'var(--border)', transition: 'all 0.3s' }} />
           ))}
         </div>
         
         <button 
           className="btn-primary" 
           style={{ padding: '18px', fontSize: 18, width: '90%' }}
           onClick={() => {
             if (step < 2) setStep(step + 1);
             else completeOnboarding();
           }}
         >
           {step < 2 ? '다음' : '해냄 시작하기'}
         </button>
      </div>
    </div>
  );
};

export default Onboarding;
