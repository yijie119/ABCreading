import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Send,
  Volume2,
  Copy,
  ExternalLink,
  Check,
  Sparkles,
} from 'lucide-react';
import type { Book, ChatMessage, ChildProfile, ParentSettings } from '../../types';
import {
  buildGeminiAppHandoffPrompt,
  chatWithGeminiBuddy,
  GeminiLiveVoiceSession,
  getOfflineBuddyReply,
  type LiveStatus,
} from '../../services/gemini';
import { speakEnglish, startListeningOnce, stopSpeaking } from '../../services/speech';

interface InteractStepProps {
  profile: ChildProfile;
  settings: ParentSettings;
  book?: Book;
  suggestedRate: number;
  onCompleteStep?: () => void;
}

export const InteractStep: React.FC<InteractStepProps> = ({
  profile,
  settings,
  book,
  suggestedRate,
  onCompleteStep,
}) => {
  const hasApiKey = Boolean(settings.geminiApiKey.trim());
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const opening = getOfflineBuddyReply(profile, '', book, 0);
    return [
      {
        id: 'welcome-0',
        role: 'assistant',
        textEn: opening.textEn,
        textZh: opening.textZh,
        timestamp: Date.now(),
      },
    ];
  });

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [liveStatus, setLiveStatus] = useState<LiveStatus>('idle');
  const [liveStatusMsg, setLiveStatusMsg] = useState('');
  const [turnCount, setTurnCount] = useState(0);

  const liveSessionRef = useRef<GeminiLiveVoiceSession | null>(null);
  const stopRecogRef = useRef<(() => void) | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopRecogRef.current?.();
      liveSessionRef.current?.disconnect();
    };
  }, []);

  const handleSendUserMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || isThinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      textEn: clean,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText('');
    setIsThinking(true);

    try {
      let reply: { textEn: string; textZh: string };
      if (hasApiKey) {
        reply = await chatWithGeminiBuddy({
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
          profile,
          book,
          history: nextHistory,
          userMessage: clean,
        });
      } else {
        reply = getOfflineBuddyReply(profile, clean, book, turnCount + 1);
      }

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        textEn: reply.textEn,
        textZh: reply.textZh,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setTurnCount((c) => c + 1);

      speakEnglish(reply.textEn, {
        rate: suggestedRate,
        preferredVoiceName: settings.preferredVoiceName,
      });

      if (turnCount + 1 >= 2 && onCompleteStep) {
        onCompleteStep();
      }
    } catch {
      const fallback = getOfflineBuddyReply(profile, clean, book, turnCount + 1);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          textEn: fallback.textEn,
          textZh: `${fallback.textZh}（网络波动，已切回本地语音伙伴）`,
          timestamp: Date.now(),
        },
      ]);
      speakEnglish(fallback.textEn, {
        rate: suggestedRate,
        preferredVoiceName: settings.preferredVoiceName,
      });
    } finally {
      setIsThinking(false);
    }
  };

  const handleToggleVoiceInput = () => {
    if (isListening) {
      stopRecogRef.current?.();
      setIsListening(false);
      return;
    }
    stopSpeaking();
    setIsListening(true);
    stopRecogRef.current = startListeningOnce({
      onInterim: (t) => setInputText(t),
      onFinal: (spoken) => {
        setIsListening(false);
        handleSendUserMessage(spoken);
      },
      onError: () => setIsListening(false),
      onEnd: () => setIsListening(false),
    });
  };

  // Gemini Live Real-Time Bidirectional Voice Call
  const handleToggleLiveCall = async () => {
    if (liveStatus === 'connected' || liveStatus === 'speaking' || liveStatus === 'connecting') {
      liveSessionRef.current?.disconnect();
      setLiveStatus('idle');
      setLiveStatusMsg('');
      return;
    }

    stopSpeaking();
    const session = new GeminiLiveVoiceSession({
      onStatus: (status, msg) => {
        setLiveStatus(status);
        if (msg !== undefined) setLiveStatusMsg(msg);
      },
      onTranscript: (role, text) => {
        if (!text.trim()) return;
        setMessages((prev) => [
          ...prev,
          {
            id: `live-${Date.now()}-${Math.random()}`,
            role,
            textEn: text.trim(),
            timestamp: Date.now(),
          },
        ]);
        if (role === 'user' && onCompleteStep) {
          onCompleteStep();
        }
      },
    });
    liveSessionRef.current = session;
    await session.connect(settings.geminiApiKey, profile, book);
  };

  const handoffPrompt = buildGeminiAppHandoffPrompt(profile, book);

  const handleCopyAndOpenGemini = async (openExternal: boolean) => {
    try {
      await navigator.clipboard.writeText(handoffPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2600);
    } catch {
      // Fallback if clipboard blocked
    }
    if (openExternal) {
      window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
    }
    onCompleteStep?.();
  };

  const quickChips = book
    ? book.conversationStarters.map((s) => s.en)
    : profile.theme === 'michael'
      ? ['Tell me about a fast bullet train!', 'Let’s fly a rocket to Mars!', 'I love playing baseball!']
      : ['I like yummy strawberry cake!', 'Tell me about a cute little bunny!', 'I love purple bows!'];

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Top Dual-Mode Google AI Live Voice Panel */}
      <div className="voice-orb-card">
        <div
          className={`voice-orb ${
            liveStatus === 'connected' || liveStatus === 'speaking' || isListening ? 'pulsing' : ''
          }`}
        >
          {profile.buddyEmoji}
        </div>
        <div>
          <h2 style={{ fontSize: '1.3rem' }}>
            和 {profile.buddyName} 语音聊英语
          </h2>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', fontWeight: 700, marginTop: 4 }}>
            {hasApiKey
              ? '已连接 Google AI Studio 免费 Key！可以直接开启实时全双工语音通话，或用下方回合制语音对话。'
              : '零 API 费用模式：可在下方直接用 iPad 原生语音和伙伴聊天，或一键把专属话题发给您的 Gemini 官方 App 开语音！'}
          </p>
        </div>

        {/* Live Call Button (when API Key is configured) */}
        {hasApiKey ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <button
              id="gemini-live-call-btn"
              className={`btn ${
                liveStatus === 'connected' || liveStatus === 'speaking' ? 'btn-accent' : 'btn-success'
              }`}
              onClick={handleToggleLiveCall}
            >
              {liveStatus === 'connected' || liveStatus === 'speaking' || liveStatus === 'connecting' ? (
                <>
                  <PhoneOff size={20} />
                  <span>挂断实时语音</span>
                </>
              ) : (
                <>
                  <PhoneCall size={20} />
                  <span>接通 Gemini 实时语音通话</span>
                </>
              )}
            </button>
            {liveStatusMsg && (
              <p
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: liveStatus === 'error' ? 'var(--danger)' : 'var(--brand-deep)',
                  maxWidth: 520,
                }}
              >
                {liveStatusMsg}
              </p>
            )}
          </div>
        ) : null}

        {/* Official Gemini App 1-Tap Handoff (Uses Existing Google AI Subscription at $0 API cost!) */}
        <div
          style={{
            width: '100%',
            background: 'var(--bg-soft)',
            borderRadius: 16,
            padding: '12px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            textAlign: 'left',
          }}
        >
          <div style={{ flex: '1 1 240px' }}>
            <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
              ✨ 联动您已订阅的官方 Gemini App（0 额外费用）
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
              已自动打包 {profile.name} 的 RAZ {profile.currentLevel} 级别、兴趣
              {book ? `与《${book.title}》` : ''}，复制粘贴给 Gemini Live 马上开聊！
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-outline btn-sm" onClick={() => handleCopyAndOpenGemini(false)}>
              {copiedPrompt ? <Check size={16} /> : <Copy size={16} />}
              <span>{copiedPrompt ? '已复制引导词' : '复制引导词'}</span>
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => handleCopyAndOpenGemini(true)}>
              <ExternalLink size={16} />
              <span>复制并打开 Gemini</span>
            </button>
          </div>
        </div>
      </div>

      {/* Turn-based Interactive Voice Chat (Works Online with Gemini AND Offline with iPad Native Voice) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
            💬 应用内双语语音聊天（{hasApiKey ? 'Gemini AI 驱动' : 'iPad 离线语音伙伴'}）
          </span>
          {onCompleteStep && (
            <button className="btn btn-gold btn-sm" onClick={onCompleteStep}>
              <Sparkles size={15} />
              <span>聊完拿星星</span>
            </button>
          )}
        </div>

        <div className="chat-stream">
          {messages.map((m) => (
            <div key={m.id} className={`chat-bubble ${m.role}`}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{m.textEn}</div>
                {m.role === 'assistant' && (
                  <button
                    onClick={() =>
                      speakEnglish(m.textEn, {
                        rate: suggestedRate,
                        preferredVoiceName: settings.preferredVoiceName,
                      })
                    }
                    style={{
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      padding: 2,
                      color: 'var(--brand)',
                      flexShrink: 0,
                    }}
                    aria-label="再听一遍"
                  >
                    <Volume2 size={18} />
                  </button>
                )}
              </div>
              {m.textZh && (
                <div
                  style={{
                    fontSize: '0.82rem',
                    marginTop: 4,
                    opacity: m.role === 'user' ? 0.9 : 0.78,
                    fontWeight: 700,
                  }}
                >
                  {m.textZh}
                </div>
              )}
            </div>
          ))}
          {isThinking && (
            <div className="chat-bubble assistant">
              <span>{profile.buddyName} 正在思考好玩的回答... ✨</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Kid-friendly Quick Topic Chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {quickChips.map((chip) => (
            <button
              key={chip}
              className="interest-chip"
              onClick={() => handleSendUserMessage(chip)}
            >
              💬 {chip}
            </button>
          ))}
        </div>

        {/* Voice + Text Input Row */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button
            id="buddy-voice-input-btn"
            className={`btn ${isListening ? 'btn-accent' : 'btn-primary'}`}
            onClick={handleToggleVoiceInput}
            style={{ flexShrink: 0 }}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            <span>{isListening ? '听完了' : '说英语'}</span>
          </button>
          <input
            className="input-field"
            placeholder="也可以直接输入英语或中文..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendUserMessage(inputText)}
          />
          <button
            className="btn btn-soft"
            onClick={() => handleSendUserMessage(inputText)}
            disabled={!inputText.trim() || isThinking}
            aria-label="发送"
          >
            <Send size={19} />
          </button>
        </div>
      </div>
    </div>
  );
};
