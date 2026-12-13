import React, { useState } from 'react';
import { X, Wand2, Sparkles, Settings } from 'lucide-react';
import type { Book, ChildProfile, ParentSettings, RazLevel } from '../types';
import { RAZ_LEVEL_SPECS } from '../data/razLevels';
import { generateRazBookWithGemini } from '../services/gemini';

interface AiBookGeneratorModalProps {
  profile: ChildProfile;
  settings: ParentSettings;
  onClose: () => void;
  onCreatedBook: (book: Book) => void;
  onOpenParentSettings: () => void;
}

export const AiBookGeneratorModal: React.FC<AiBookGeneratorModalProps> = ({
  profile,
  settings,
  onClose,
  onCreatedBook,
  onOpenParentSettings,
}) => {
  const [topic, setTopic] = useState(
    profile.theme === 'michael'
      ? 'Exploring a giant cosmic black hole with a glowing golden gas ring'
      : 'Cute little bunny and kitty sharing yummy cupcakes'
  );
  const [level, setLevel] = useState<RazLevel>(profile.currentLevel);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const quickIdeas =
    profile.theme === 'michael'
      ? [
          '星际飞船穿越发光吸积盘探索黑洞',
          '太空望远镜发现超大质量黑洞与虫洞',
          '新干线电车穿越海底隧道',
          '超级喷气客机飞越雪山',
          '棒球少年击出绝杀全垒打',
        ]
      : [
          '小兔子和小熊做草莓布丁',
          '戴紫色蝴蝶结的酷萌小猫过生日',
          '软萌小仓鼠的美食野餐会',
          '小动物们开水果奶茶店',
        ];

  const handleGenerate = async () => {
    if (!settings.geminiApiKey.trim()) {
      setError('请先在家长中心填入免费的 Google AI Studio API Key，就能无限生成定制绘本！');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const book = await generateRazBookWithGemini({
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        profile,
        topic: topic.trim() || profile.interests[0],
        level,
      });
      onCreatedBook(book);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成绘本失败，请稍后重试。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Wand2 size={22} color="var(--brand)" />
            为 {profile.name} 生成专属 RAZ 绘本
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>

        <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>
          Google AI 会严格按照所选 RAZ 分级的词汇量和句型难度，一次性生成 6 页故事、重点词表、配音文本、听写造句和理解小测！
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>
              1. 选择 RAZ 分级难度
            </label>
            <select
              className="input-field"
              value={level}
              onChange={(e) => setLevel(e.target.value as RazLevel)}
            >
              {RAZ_LEVEL_SPECS.slice(0, 14).map((spec) => (
                <option key={spec.level} value={spec.level}>
                  RAZ {spec.level} 级 · {spec.stageZh}（{spec.wordsPerPage}）
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>
              2. 输入想看的故事主题（中英文均可）
            </label>
            <input
              className="input-field"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="比如：火星车发现发光水晶 / 小猫吃草莓蛋糕..."
            />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {quickIdeas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  className="interest-chip"
                  onClick={() => setTopic(idea)}
                >
                  ✨ {idea}
                </button>
              ))}
            </div>
          </div>

          {!settings.geminiApiKey.trim() && (
            <div
              style={{
                background: 'var(--gold-soft)',
                borderRadius: 14,
                padding: '12px 14px',
                color: '#5B3700',
                fontSize: '0.86rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span>还未配置 Google AI Studio 免费 API Key（申请免费、无需绑卡）。</span>
              <button
                className="btn btn-gold btn-sm"
                onClick={() => {
                  onClose();
                  onOpenParentSettings();
                }}
              >
                <Settings size={15} />
                <span>去家长中心填写 Key</span>
              </button>
            </div>
          )}

          {error && (
            <div style={{ color: 'var(--danger)', fontWeight: 800, fontSize: '0.88rem' }}>{error}</div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button className="btn btn-outline" onClick={onClose}>
              取消
            </button>
            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={loading || !settings.geminiApiKey.trim()}
            >
              <Sparkles size={18} />
              <span>{loading ? 'AI 正在创作 6 页绘本...' : '立即生成绘本'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
