import React, { useMemo, useState } from 'react';
import {
  X,
  Lock,
  CheckCircle2,
  Upload,
  Download,
  FileUp,
  KeyRound,
  Users,
  ShieldCheck,
  Trash2,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type {
  Book,
  BookProgress,
  ChildProfile,
  ParentSettings,
  RazLevel,
  SavedVocab,
  WritingMode,
} from '../types';
import { RAZ_LEVEL_SPECS } from '../data/razLevels';
import { APP_RELEASE_DATE, APP_RELEASE_HIGHLIGHTS, APP_VERSION, forceRefreshAppVersion } from '../data/appVersion';
import { testGeminiApiKey } from '../services/gemini';
import { exportFullBackup, importFullBackup } from '../services/db';
import { getEnglishVoices } from '../services/speech';

interface ParentCenterProps {
  profiles: ChildProfile[];
  books: Book[];
  progressList: BookProgress[];
  vocabList: SavedVocab[];
  settings: ParentSettings;
  onClose: () => void;
  onUpdateProfile: (profile: ChildProfile) => void;
  onUpdateSettings: (settings: ParentSettings) => void;
  onAddBook: (book: Book) => void;
  onDeleteBook: (bookId: string) => void;
  onBackupImported: () => void;
}

export const ParentCenter: React.FC<ParentCenterProps> = ({
  profiles,
  books,
  progressList,
  vocabList,
  settings,
  onClose,
  onUpdateProfile,
  onUpdateSettings,
  onAddBook,
  onDeleteBook,
  onBackupImported,
}) => {
  const [mathChallenge] = useState(() => {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 7 + Math.floor(Math.random() * 5);
    return { a, b, answer: a * b };
  });
  const [gateInput, setGateInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [gateError, setGateError] = useState('');
  const [updatingApp, setUpdatingApp] = useState(false);

  const [tab, setTab] = useState<'kids' | 'ai' | 'pdf' | 'backup'>('kids');

  const [newInterestByKid, setNewInterestByKid] = useState<Record<string, string>>({});

  const [apiKeyDraft, setApiKeyDraft] = useState(settings.geminiApiKey);
  const [modelDraft, setModelDraft] = useState(settings.geminiModel);
  const [eyeCareEnabled, setEyeCareEnabled] = useState(settings.eyeCareEnabled);
  const [eyeCareMinutes, setEyeCareMinutes] = useState(settings.eyeCareMinutes);
  const [preferredVoice, setPreferredVoice] = useState(settings.preferredVoiceName);
  const [testingKey, setTestingKey] = useState(false);
  const [keyStatusMsg, setKeyStatusMsg] = useState('');

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfLevel, setPdfLevel] = useState<RazLevel>('C');
  const [pdfTargetKid, setPdfTargetKid] = useState<'michael' | 'lucy' | 'both'>('both');
  const [pdfProgress, setPdfProgress] = useState('');
  const [importingPdf, setImportingPdf] = useState(false);

  const [backupMsg, setBackupMsg] = useState('');

  const englishVoices = useMemo(() => getEnglishVoices(), []);
  const customBooks = useMemo(() => books.filter((b) => b.source !== 'builtin'), [books]);

  const handleForceUpdate = async () => {
    setUpdatingApp(true);
    await forceRefreshAppVersion();
  };

  const handleUnlock = () => {
    const clean = gateInput.trim();
    if (clean === String(mathChallenge.answer) || clean === settings.parentPin) {
      setUnlocked(true);
      setGateError('');
    } else {
      setGateError('答案不对哦，请家长输入正确乘积或 4 位家长密码（默认 2026）。');
    }
  };

  const handleSaveAiSettings = () => {
    onUpdateSettings({
      ...settings,
      geminiApiKey: apiKeyDraft.trim(),
      geminiModel: modelDraft,
      eyeCareEnabled,
      eyeCareMinutes,
      preferredVoiceName: preferredVoice,
    });
    setKeyStatusMsg('✅ 设置已保存到本机（API Key 不会上传到任何第三方服务器）。');
  };

  const handleTestApiKey = async () => {
    if (!apiKeyDraft.trim()) {
      setKeyStatusMsg('请先粘贴 Google AI Studio API Key。');
      return;
    }
    setTestingKey(true);
    setKeyStatusMsg('正在测试连接 Google AI...');
    try {
      const { ok, modelUsed } = await testGeminiApiKey(apiKeyDraft.trim(), modelDraft);
      if (ok) {
        onUpdateSettings({
          ...settings,
          geminiApiKey: apiKeyDraft.trim(),
          geminiModel: modelUsed,
          eyeCareEnabled,
          eyeCareMinutes,
          preferredVoiceName: preferredVoice,
        });
        setModelDraft(modelUsed);
        setKeyStatusMsg(`🎉 连接成功（已自动匹配可用模型：${modelUsed}）！已保存 Key，可以使用 AI 跟读评分、语音对话和绘本生成啦！`);
      } else {
        setKeyStatusMsg('连接有响应但未通过校验，请确认模型名称或 Key 权限。');
      }
    } catch (err) {
      setKeyStatusMsg(err instanceof Error ? err.message : '测试失败，请检查网络或 API Key。');
    } finally {
      setTestingKey(false);
    }
  };

  const handleImportPdf = async () => {
    if (!pdfFile) return;
    setImportingPdf(true);
    setPdfProgress('正在按需加载 PDF 解析引擎...');
    try {
      const { importRazPdfToBook } = await import('../services/pdfImporter');
      const book = await importRazPdfToBook({
        file: pdfFile,
        title: pdfTitle.trim() || pdfFile.name.replace(/\.pdf$/i, ''),
        level: pdfLevel,
        interests: ['RAZ 导入绘本'],
        targetKid: pdfTargetKid,
        geminiApiKey: settings.geminiApiKey,
        geminiModel: settings.geminiModel,
        onProgress: (_cur, _tot, status) => setPdfProgress(status),
      });
      onAddBook(book);
      setPdfProgress(`✅ 导入成功！《${book.title}》（共 ${book.pages.length} 页）已加入书架！`);
      setPdfFile(null);
      setPdfTitle('');
    } catch (err) {
      setPdfProgress(err instanceof Error ? `导入失败：${err.message}` : 'PDF 解析失败，请确认文件未加密。');
    } finally {
      setImportingPdf(false);
    }
  };

  const handleExportBackup = async () => {
    const json = await exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abcreading-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('✅ 备份文件已导出！可通过隔空投送 AirDrop 发给另一台 iPad / iPhone 导入。');
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importFullBackup(text);
      setBackupMsg('✅ 备份已成功恢复！进度、星星、贴纸和自定义绘本已同步。');
      onBackupImported();
    } catch (err) {
      setBackupMsg(err instanceof Error ? `导入失败：${err.message}` : '备份文件格式无效。');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={23} color="var(--brand)" />
            家长中心与设置
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="关闭家长中心">
            <X size={20} />
          </button>
        </div>

        {/* Always-accessible Version & Safe 1-Tap Update Bar */}
        <div
          style={{
            background: 'var(--bg-soft)',
            borderRadius: 14,
            padding: '10px 14px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ fontSize: '0.84rem' }}>
            <strong style={{ color: 'var(--brand-deep)' }}>当前版本：{APP_VERSION}</strong>
            <span style={{ color: 'var(--ink-muted)', marginLeft: 6 }}>（{APP_RELEASE_DATE}）</span>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
              {APP_RELEASE_HIGHLIGHTS}
            </div>
          </div>
          <button
            id="check-app-update-btn"
            className="btn btn-outline btn-sm"
            onClick={handleForceUpdate}
            disabled={updatingApp}
          >
            <RefreshCw size={15} />
            <span>{updatingApp ? '正在拉取最新版...' : '检查并刷新最新版'}</span>
          </button>
        </div>

        {!unlocked ? (
          <div style={{ textAlign: 'center', padding: '18px 8px' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: 'var(--brand-soft)',
                color: 'var(--brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px',
              }}
            >
              <Lock size={30} />
            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: 6 }}>家长安全验证</h3>
            <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, marginBottom: 16 }}>
              请输入算术题答案进入家长中心：<strong>{mathChallenge.a} × {mathChallenge.b} = ?</strong>
            </p>
            <div style={{ display: 'flex', gap: 10, maxWidth: 320, margin: '0 auto' }}>
              <input
                id="parent-gate-input"
                type="number"
                inputMode="numeric"
                className="input-field"
                style={{ textAlign: 'center', fontSize: '1.2rem', fontWeight: 800 }}
                placeholder="输入答案或 PIN"
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
              />
              <button id="parent-gate-unlock-btn" className="btn btn-primary" onClick={handleUnlock}>
                解锁
              </button>
            </div>
            {gateError && (
              <p style={{ color: 'var(--danger)', fontSize: '0.86rem', fontWeight: 700, marginTop: 10 }}>
                {gateError}
              </p>
            )}
          </div>
        ) : (
          <div>
            {/* Parent Tabs */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
              <button
                className={`btn btn-sm ${tab === 'kids' ? 'btn-primary' : 'btn-soft'}`}
                onClick={() => setTab('kids')}
              >
                <Users size={16} />
                <span>兄妹报告与分级</span>
              </button>
              <button
                className={`btn btn-sm ${tab === 'ai' ? 'btn-primary' : 'btn-soft'}`}
                onClick={() => setTab('ai')}
              >
                <KeyRound size={16} />
                <span>Google AI 与护眼</span>
              </button>
              <button
                className={`btn btn-sm ${tab === 'pdf' ? 'btn-primary' : 'btn-soft'}`}
                onClick={() => setTab('pdf')}
              >
                <FileUp size={16} />
                <span>导入 RAZ PDF</span>
              </button>
              <button
                className={`btn btn-sm ${tab === 'backup' ? 'btn-primary' : 'btn-soft'}`}
                onClick={() => setTab('backup')}
              >
                <Download size={16} />
                <span>iPad/iPhone 备份</span>
              </button>
            </div>

            {/* TAB 1: KIDS REPORTS & LEVEL/INTEREST MANAGEMENT */}
            {tab === 'kids' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {profiles.map((kid) => {
                  const kidProgress = progressList.filter((p) => p.childId === kid.id);
                  const finishedBooks = kidProgress.filter((p) => p.completedSteps.length >= 3).length;
                  const kidVocab = vocabList.filter((v) => v.childId === kid.id);
                  const scores = kidProgress.flatMap((p) =>
                    [p.speakBestScore, p.writeBestScore, p.playBestScore].filter((s) => s > 0)
                  );
                  const avgAcc =
                    scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

                  return (
                    <div
                      key={kid.id}
                      style={{
                        background: 'var(--bg-soft)',
                        borderRadius: 18,
                        padding: 16,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img src={kid.avatarUrl} alt={kid.name} className="kid-avatar-sm" style={{ width: 46, height: 46 }} />
                          <div>
                            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem' }}>
                              {kid.name}（{kid.chineseRole} · {kid.birthYear}年）
                            </div>
                            <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                              ⭐ {kid.stars} 颗星 · 📚 完读 {finishedBooks} 本 · 🔤 生词 {kidVocab.length} 个
                              {avgAcc > 0 ? ` · 🎯 均分 ${avgAcc}%` : ''}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginTop: 14 }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                            当前 RAZ 级别
                          </label>
                          <select
                            className="input-field"
                            value={kid.currentLevel}
                            onChange={(e) =>
                              onUpdateProfile({ ...kid, currentLevel: e.target.value as RazLevel })
                            }
                          >
                            {RAZ_LEVEL_SPECS.map((s) => (
                              <option key={s.level} value={s.level}>
                                RAZ {s.level} · {s.stageZh}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                            目标进阶 RAZ 级别
                          </label>
                          <select
                            className="input-field"
                            value={kid.targetLevel}
                            onChange={(e) =>
                              onUpdateProfile({ ...kid, targetLevel: e.target.value as RazLevel })
                            }
                          >
                            {RAZ_LEVEL_SPECS.map((s) => (
                              <option key={s.level} value={s.level}>
                                RAZ {s.level}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                            “写”练习模式
                          </label>
                          <select
                            className="input-field"
                            value={kid.writingMode}
                            onChange={(e) =>
                              onUpdateProfile({ ...kid, writingMode: e.target.value as WritingMode })
                            }
                          >
                            <option value="trace-and-tiles">手指描红 + 字母积木（低龄）</option>
                            <option value="dictation-and-sentences">看图听写 + 造句挑战（中高龄）</option>
                          </select>
                        </div>
                      </div>

                      {/* Interest Tags Editor */}
                      <div style={{ marginTop: 12 }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 800, display: 'block', marginBottom: 6 }}>
                          兴趣标签（影响书架排序、AI 生成绘本和语音聊天话题）
                        </label>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                          {kid.interests.map((tag) => (
                            <span
                              key={tag}
                              className="pill"
                              style={{ background: '#fff', color: 'var(--ink-primary)', border: '1px solid var(--border-subtle)' }}
                            >
                              {tag}
                              <button
                                onClick={() =>
                                  onUpdateProfile({
                                    ...kid,
                                    interests: kid.interests.filter((t) => t !== tag),
                                  })
                                }
                                style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '0 2px', color: 'var(--danger)' }}
                                aria-label={`删除兴趣 ${tag}`}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <input
                            className="input-field"
                            style={{ minHeight: 38 }}
                            placeholder="新增兴趣，如：恐龙 Dinosaurs / 乐高 Lego"
                            value={newInterestByKid[kid.id] ?? ''}
                            onChange={(e) =>
                              setNewInterestByKid((prev) => ({ ...prev, [kid.id]: e.target.value }))
                            }
                          />
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              const val = (newInterestByKid[kid.id] ?? '').trim();
                              if (!val) return;
                              onUpdateProfile({ ...kid, interests: [...kid.interests, val] });
                              setNewInterestByKid((prev) => ({ ...prev, [kid.id]: '' }));
                            }}
                          >
                            <Plus size={16} /> 添加
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: GOOGLE AI & EYE CARE */}
            {tab === 'ai' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ background: 'var(--brand-soft)', borderRadius: 16, padding: 14, fontSize: '0.86rem' }}>
                  <strong>💡 如何零成本领取 Google AI Studio 免费 API Key：</strong>
                  <ol style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}>
                    <li>
                      用您的 Google 账号打开{' '}
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--brand-deep)', fontWeight: 800 }}
                      >
                        aistudio.google.com/apikey
                      </a>
                    </li>
                    <li>点击 “Create API Key” 免费生成（无需绑卡即有免费每日额度）。</li>
                    <li>粘贴到下方保存，即可解锁应用内 Gemini 实时语音、AI 兴趣绘本生成和 PDF 智能识别！</li>
                  </ol>
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>
                    Google AI Studio API Key（仅存本机浏览器，不上传）
                  </label>
                  <input
                    id="gemini-api-key-input"
                    type="password"
                    className="input-field"
                    placeholder="AIzaSy..."
                    value={apiKeyDraft}
                    onChange={(e) => setApiKeyDraft(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>Gemini 文本/多模态模型</label>
                    <select
                      className="input-field"
                      value={modelDraft}
                      onChange={(e) => setModelDraft(e.target.value)}
                    >
                      <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite（推荐 · 响应最快 · 免费额度高）</option>
                      <option value="gemini-flash-latest">gemini-flash-latest（自动指向最新免费 Flash）</option>
                      <option value="gemini-3.8-flash">gemini-3.8-flash（最新旗舰 Flash · 语音与推理更强）</option>
                      <option value="gemini-3.6-flash">gemini-3.6-flash（稳定均衡多模态）</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>
                      iPad/浏览器朗读音色
                    </label>
                    <select
                      className="input-field"
                      value={preferredVoice}
                      onChange={(e) => setPreferredVoice(e.target.value)}
                    >
                      <option value="">自动挑选最清晰美式童趣女声</option>
                      {englishVoices.map((v) => (
                        <option key={v.name} value={v.name}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Eye Care Timer */}
                <div
                  style={{
                    background: 'var(--bg-soft)',
                    borderRadius: 16,
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800 }}>👀 护眼定时休息提醒</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                      到达设定时间温柔弹窗提醒 Michael / Lucy 远眺休息
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800 }}>
                      <input
                        type="checkbox"
                        checked={eyeCareEnabled}
                        onChange={(e) => setEyeCareEnabled(e.target.checked)}
                      />
                      开启
                    </label>
                    <select
                      className="input-field"
                      style={{ width: 120, minHeight: 38 }}
                      value={eyeCareMinutes}
                      onChange={(e) => setEyeCareMinutes(Number(e.target.value))}
                    >
                      <option value={15}>15 分钟</option>
                      <option value={20}>20 分钟</option>
                      <option value={30}>30 分钟</option>
                    </select>
                  </div>
                </div>

                {keyStatusMsg && (
                  <p style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--brand-deep)' }}>{keyStatusMsg}</p>
                )}

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={handleSaveAiSettings}>
                    <CheckCircle2 size={18} />
                    <span>保存设置</span>
                  </button>
                  <button
                    className="btn btn-soft"
                    onClick={handleTestApiKey}
                    disabled={testingKey || !apiKeyDraft.trim()}
                  >
                    <span>{testingKey ? '测试中...' : '测试 Gemini Key 连通性'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: RAZ PDF IMPORTER */}
            {tab === 'pdf' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                  以后整理好 RAZ PDF 绘本后，直接在这里上传！程序会在本机把 PDF 拆成翻页绘本存入书架；如果已填 Gemini Key，扫描版 PDF 也能自动识别英文句子并支持逐句点读！
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                      选择 RAZ PDF 文件
                    </label>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="input-field"
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        setPdfFile(f);
                        if (f && !pdfTitle) setPdfTitle(f.name.replace(/\.pdf$/i, ''));
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                      绘本名称
                    </label>
                    <input
                      className="input-field"
                      placeholder="例如：All About Trains"
                      value={pdfTitle}
                      onChange={(e) => setPdfTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                      RAZ 级别
                    </label>
                    <select
                      className="input-field"
                      value={pdfLevel}
                      onChange={(e) => setPdfLevel(e.target.value as RazLevel)}
                    >
                      {RAZ_LEVEL_SPECS.map((s) => (
                        <option key={s.level} value={s.level}>
                          RAZ {s.level}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 800, display: 'block', marginBottom: 4 }}>
                      推荐给谁
                    </label>
                    <select
                      className="input-field"
                      value={pdfTargetKid}
                      onChange={(e) => setPdfTargetKid(e.target.value as 'michael' | 'lucy' | 'both')}
                    >
                      <option value="both">兄妹通用</option>
                      <option value="michael">Michael（哥哥）</option>
                      <option value="lucy">Lucy（妹妹）</option>
                    </select>
                  </div>
                </div>

                <div>
                  <button
                    className="btn btn-primary"
                    disabled={!pdfFile || importingPdf}
                    onClick={handleImportPdf}
                  >
                    <Upload size={18} />
                    <span>{importingPdf ? '正在解析拆页...' : '开始导入为翻页绘本'}</span>
                  </button>
                </div>

                {pdfProgress && (
                  <p style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--brand-deep)' }}>{pdfProgress}</p>
                )}

                {customBooks.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <h4 style={{ marginBottom: 8 }}>已导入 / AI 生成的自定义绘本（{customBooks.length}）</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {customBooks.map((b) => (
                        <div
                          key={b.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'var(--bg-soft)',
                            padding: '10px 14px',
                            borderRadius: 12,
                          }}
                        >
                          <div>
                            <strong>{b.title}</strong> · RAZ {b.level} ({b.source === 'ai' ? 'AI生成' : 'PDF导入'})
                          </div>
                          <button
                            className="icon-btn"
                            style={{ width: 34, height: 34, color: 'var(--danger)' }}
                            onClick={() => onDeleteBook(b.id)}
                            aria-label="删除绘本"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: BACKUP & CROSS-DEVICE SYNC */}
            {tab === 'backup' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                  数据全部保存在当前设备的浏览器本地（支持离线使用）。如果想在 <strong>iPad 和 iPhone</strong> 之间同步 Michael 和 Lucy 的学习记录、星星贴纸和自定义绘本，只需点下面导出备份文件，通过 AirDrop / 微信 / iCloud 发到另一台设备导入即可（不含 API Key，安全无忧）。
                </p>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={handleExportBackup}>
                    <Download size={18} />
                    <span>导出 JSON 学习备份</span>
                  </button>

                  <label className="btn btn-soft" style={{ cursor: 'pointer' }}>
                    <Upload size={18} />
                    <span>导入 JSON 备份恢复</span>
                    <input
                      type="file"
                      accept="application/json"
                      style={{ display: 'none' }}
                      onChange={handleImportBackupFile}
                    />
                  </label>
                </div>

                {backupMsg && (
                  <p style={{ fontWeight: 800, color: 'var(--success-deep)', fontSize: '0.9rem' }}>{backupMsg}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
