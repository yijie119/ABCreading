import React from 'react';
import { Eye, Sparkles } from 'lucide-react';

interface EyeCareOverlayProps {
  minutesElapsed: number;
  kidName: string;
  onResume: () => void;
}

export const EyeCareOverlay: React.FC<EyeCareOverlayProps> = ({
  minutesElapsed,
  kidName,
  onResume,
}) => {
  return (
    <div className="modal-backdrop">
      <div className="modal-sheet" style={{ textAlign: 'center', maxWidth: 460 }}>
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: 24,
            background: 'var(--success-soft)',
            color: 'var(--success-deep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
          }}
        >
          <Eye size={38} />
        </div>
        <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>
          👀 护眼小休息时间到啦！
        </h2>
        <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, marginBottom: 18 }}>
          {kidName} 已经认真学习英语 <strong>{minutesElapsed} 分钟</strong> 啦！
          先看看窗外的绿树或远方 20 秒，喝口水眨眨眼，再回来继续探险吧～
        </p>
        <button className="btn btn-success" onClick={onResume}>
          <Sparkles size={19} />
          <span>眼睛休息好了，继续学习！</span>
        </button>
      </div>
    </div>
  );
};
