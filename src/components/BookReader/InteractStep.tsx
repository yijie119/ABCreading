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
  chatWithGeminiBuddyAudio,
  GeminiLiveVoiceSession,
  getOfflineBuddyReply,
  type LiveStatus,
} from '../../services/gemini';
import { encodePcmChunksToWavBlob } from '../../services/audioWav';
import { playFanfare, playPop, playSparkle } from '../../services/sfx';
import { pickRecorderMimeType, speakEnglish, startListeningOnce, stopSpeaking } from '../../services/speech';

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
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [liveStatus, setLiveStatus] = useState<LiveStatus>('idle');
  const [liveStatusMsg, setLiveStatusMsg] = useState('');
  const [turnCount, setTurnCount] = useState(0);

  const liveSessionRef = useRef<GeminiLiveVoiceSession | null>(null);
  const stopRecogRef = useRef<(() => void) | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Direct PCM WAV capture (+ MediaRecorder backup) for rock-solid iPad Home-Screen PWA voice chat
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const pcmSampleRateRef = useRef<number>(44100);
  const peakPcmRef = useRef<number>(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const stopWavRecorder = () => {
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      if (mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      mediaRecorderRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setVolumeLevel(0);
  };

  // Award the interact step at most ONCE per visit (prevents star inflation on every turn / live chunk)
  const completedRef = useRef(false);
  const [stepCompleted, setStepCompleted] = useState(false);
  const liveUserTurnsRef = useRef(0);
  const markComplete = (withFanfare: boolean) => {
    if (completedRef.current || !onCompleteStep) return;
    completedRef.current = true;
    setStepCompleted(true);
    if (withFanfare) playFanfare();
    onCompleteStep();
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSpeaking();
      stopRecogRef.current?.();
      stopWavRecorder();
      liveSessionRef.current?.disconnect();
    };
  }, []);

  const handleSendUserMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || isThinking) return;

    playPop();
    setVoiceError('');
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
      playSparkle();

      speakEnglish(reply.textEn, {
        rate: suggestedRate,
        preferredVoiceName: settings.preferredVoiceName,
      });

      if (turnCount + 1 >= 2) markComplete(true);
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

  // Start / stop reliable 16kHz PCM WAV (+ MediaRecorder backup) voice input when Gemini Key is active
  const handleToggleWavVoiceChat = async () => {
    if (isListening) {
      setIsListening(false);
      // If MediaRecorder is running, flush its final chunk before tearing down
      const rec = mediaRecorderRef.current;
      let fallbackBlob: Blob | null = null;
      if (rec && rec.state !== 'inactive') {
        fallbackBlob = await new Promise<Blob | null>((resolve) => {
          const mime = rec.mimeType || 'audio/mp4';
          rec.onstop = () => {
            resolve(mediaChunksRef.current.length > 0 ? new Blob(mediaChunksRef.current, { type: mime }) : null);
          };
          try {
            rec.stop();
          } catch {
            resolve(null);
          }
        });
      }
      stopWavRecorder();

      const hasPcm = pcmChunksRef.current.length > 0;
      if (hasPcm && peakPcmRef.current < 0.015) {
        setVoiceError('没有听到声音哦，点一下按钮大声说英语（或中英混说都可以），说完再点停止！');
        return;
      }

      const audioBlob = hasPcm
        ? encodePcmChunksToWavBlob(pcmChunksRef.current, pcmSampleRateRef.current, 16000)
        : fallbackBlob;
      if (!audioBlob || audioBlob.size < 64) {
        setVoiceError('没有录到声音哦，请点一下按钮大声说英语，说完再点停止！');
        return;
      }

      setIsThinking(true);
      setVoiceError('');
      try {
        const res = await chatWithGeminiBuddyAudio({
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
          profile,
          book,
          history: messages,
          audioBlob,
        });
        if (!mountedRef.current) return;

        const heard = res.heardText || '（语音消息）';
        const userMsg: ChatMessage = {
          id: `u-${Date.now()}`,
          role: 'user',
          textEn: `🎙️ ${heard}`,
          timestamp: Date.now(),
        };
        const botMsg: ChatMessage = {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          textEn: res.textEn,
          textZh: res.textZh,
          timestamp: Date.now() + 1,
        };
        setMessages((prev) => [...prev, userMsg, botMsg]);
        setTurnCount((c) => c + 1);
        playSparkle();

        speakEnglish(res.textEn, {
          rate: suggestedRate,
          preferredVoiceName: settings.preferredVoiceName,
        });

        if (turnCount + 1 >= 2) markComplete(true);
      } catch (err) {
        if (!mountedRef.current) return;
        const reason = err instanceof Error ? err.message : String(err);
        setVoiceError(`语音发送失败：${reason.slice(0, 140)}`);
      } finally {
        if (mountedRef.current) setIsThinking(false);
      }
      return;
    }

    stopSpeaking();
    setVoiceError('');
    pcmChunksRef.current = [];
    mediaChunksRef.current = [];
    peakPcmRef.current = 0;

    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError('当前浏览器不支持麦克风，请用 iPad Safari 打开。');
      return;
    }

    // iOS: create + resume the AudioContext synchronously inside the tap gesture (before any await),
    // otherwise Safari may keep it 'suspended' and capture silent PCM.
    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    let earlyCtx: AudioContext | null = null;
    try {
      if (AudioCtxCtor) {
        earlyCtx = new AudioCtxCtor();
        audioCtxRef.current = earlyCtx;
        void earlyCtx.resume().catch(() => {});
      }
    } catch {
      earlyCtx = null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      mediaStreamRef.current = stream;

      if (earlyCtx) {
        const ctx = earlyCtx;
        pcmSampleRateRef.current = ctx.sampleRate || 44100;
        await ctx.resume().catch(() => {});

        const src = ctx.createMediaStreamSource(stream);
        const processor = ctx.createScriptProcessor(4096, 1, 1);
        const silentGain = ctx.createGain();
        silentGain.gain.value = 0;

        processor.onaudioprocess = (ev) => {
          const input = ev.inputBuffer.getChannelData(0);
          const copy = new Float32Array(input.length);
          let maxAbs = 0;
          for (let i = 0; i < input.length; i++) {
            const v = input[i];
            copy[i] = v;
            const a = Math.abs(v);
            if (a > maxAbs) maxAbs = a;
          }
          if (maxAbs > peakPcmRef.current) peakPcmRef.current = maxAbs;
          setVolumeLevel(Math.min(100, Math.round(maxAbs * 260)));
          pcmChunksRef.current.push(copy);
        };

        src.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(ctx.destination);
        processorRef.current = processor;
      }

      // Also start MediaRecorder as backup in case ScriptProcessor is unavailable/suspended
      if (typeof MediaRecorder !== 'undefined') {
        try {
          const mime = pickRecorderMimeType();
          const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          rec.ondataavailable = (ev) => {
            if (ev.data.size > 0) mediaChunksRef.current.push(ev.data);
          };
          rec.start();
          mediaRecorderRef.current = rec;
        } catch {
          // PCM WAV capture still works on its own
        }
      }

      playPop();
      setIsListening(true);
    } catch {
      stopWavRecorder();
      setIsListening(false);
      setVoiceError('请在 iPad 弹窗中点击“允许”使用麦克风哦！');
    }
  };

  const handleToggleVoiceInput = () => {
    if (hasApiKey) {
      handleToggleWavVoiceChat();
      return;
    }
    if (isListening) {
      stopRecogRef.current?.();
      setIsListening(false);
      return;
    }
    stopSpeaking();
    setVoiceError('');
    setIsListening(true);
    stopRecogRef.current = startListeningOnce({
      onInterim: (t) => setInputText(t),
      onFinal: (spoken) => {
        setIsListening(false);
        handleSendUserMessage(spoken);
      },
      onError: (msg) => {
        setIsListening(false);
        setVoiceError(msg);
      },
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
        if (msg !== undefined) {
          setLiveStatusMsg(
            status === 'error'
              ? `${msg}（推荐直接点下方「🎙️ 说英语」按钮，同样由 Gemini 实时听音对话且 100% 稳定！）`
              : msg
          );
        }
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
        if (role === 'user') {
          liveUserTurnsRef.current += 1;
          if (liveUserTurnsRef.current >= 2) markComplete(true);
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
    markComplete(false);
  };

  const quickChips = book
    ? book.conversationStarters.map((s) => s.en)
    : profile.theme === 'michael'
      ? [
          'Tell me a cool secret about black holes!',
          'Let’s fly a rocket to Mars!',
          'Tell me about a fast bullet train!',
          'I love playing baseball!',
        ]
      : ['I like yummy strawberry cake!', 'Tell me about a cute little bunny!', 'I love purple bows!'];

  const latestAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Top Dual-Mode Google AI Live Voice Panel */}
      <div className="voice-orb-card">
        <button
          type="button"
          className={`voice-orb ${
            liveStatus === 'connected' || liveStatus === 'speaking' || isListening ? 'pulsing' : ''
          }`}
          style={{ border: 'none', cursor: 'pointer' }}
          title="点我重听伙伴刚才说的话"
          onClick={() => {
            if (latestAssistantMsg) {
              speakEnglish(latestAssistantMsg.textEn, {
                rate: suggestedRate,
                preferredVoiceName: settings.preferredVoiceName,
              });
            }
          }}
        >
          {profile.buddyEmoji}
        </button>
        <div>
          <h2 style={{ fontSize: '1.3rem' }}>
            和 {profile.buddyName} 语音聊英语
          </h2>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', fontWeight: 700, marginTop: 4 }}>
            {hasApiKey
              ? '已连接您的 Google AI Studio 免费 Key！点下方「🎙️ 说英语」可直接语音畅聊（中英混说也能听懂），点头像可随时重听！'
              : '零 API 费用模式：可在下方直接聊天，或一键把专属话题发给您的 Gemini 官方 App 开语音！'}
          </p>
        </div>

        {/* Live Call Button (when API Key is configured) */}
        {hasApiKey ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <button
              id="gemini-live-call-btn"
              className={`btn ${
                liveStatus === 'connected' || liveStatus === 'speaking' ? 'btn-accent' : 'btn-soft'
              }`}
              onClick={handleToggleLiveCall}
            >
              {liveStatus === 'connected' || liveStatus === 'speaking' || liveStatus === 'connecting' ? (
                <>
                  <PhoneOff size={18} />
                  <span>挂断实时通话</span>
                </>
              ) : (
                <>
                  <PhoneCall size={18} />
                  <span>实验功能：Live 全双工通话</span>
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

        {/* Official Gemini App 1-Tap Handoff */}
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

      {/* Turn-based Interactive Voice Chat (WAV Audio -> Gemini when API Key is set!) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
            💬 应用内双语语音聊天（{hasApiKey ? 'Gemini AI 真听音驱动 · 点单词可慢读' : 'iPad 本地语音伙伴'}）
          </span>
          {onCompleteStep && (
            <button
              className="btn btn-gold btn-sm"
              disabled={turnCount < 1 || stepCompleted}
              title={turnCount < 1 ? '先和 AI 伙伴聊至少 1 句哦' : undefined}
              onClick={() => markComplete(true)}
            >
              <Sparkles size={15} />
              <span>
                {stepCompleted ? '已领取本步星星 ✓' : turnCount < 1 ? '先聊 1 句再拿星星' : '聊完拿星星'}
              </span>
            </button>
          )}
        </div>

        <div className="chat-stream">
          {messages.map((m) => (
            <div key={m.id} className={`chat-bubble ${m.role}`}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, display: 'flex', flexWrap: 'wrap', gap: '0 5px' }}>
                  {m.role === 'assistant'
                    ? m.textEn.split(/\s+/).map((tok, i) => (
                        <span
                          key={`${m.id}-${i}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            const clean = tok.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
                            if (clean) {
                              playPop();
                              speakEnglish(clean, { rate: 0.68, preferredVoiceName: settings.preferredVoiceName });
                            }
                          }}
                          style={{ cursor: 'pointer', borderRadius: 6, padding: '0 2px' }}
                          title="点这个单词慢速听发音"
                        >
                          {tok}
                        </span>
                      ))
                    : m.textEn}
                </div>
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
              <span>{profile.buddyName} 正在认真听并思考好玩的回答... ✨</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Live Recording Volume Bar when listening */}
        {isListening && hasApiKey && (
          <div
            style={{
              marginTop: 10,
              padding: '10px 14px',
              borderRadius: 14,
              background: 'var(--accent-soft)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--accent)' }}>
              🎙️ 正在录音（说英语或中英混说都行，说完点「说完发送」）
            </span>
            <div
              style={{
                flex: 1,
                height: 10,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.7)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.max(8, volumeLevel)}%`,
                  height: '100%',
                  background: 'var(--accent)',
                  borderRadius: 999,
                  transition: 'width 80ms linear',
                }}
              />
            </div>
          </div>
        )}

        {voiceError && (
          <div style={{ marginTop: 8, color: 'var(--danger)', fontWeight: 800, fontSize: '0.84rem' }}>
            {voiceError}
          </div>
        )}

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
            disabled={isThinking}
            style={{ flexShrink: 0 }}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            <span>{isListening ? (hasApiKey ? '说完发送' : '听完了') : '说英语'}</span>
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
