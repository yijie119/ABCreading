import React from 'react';

export function renderMichaelScene(sceneKey: string): React.ReactNode | null {
  switch (sceneKey) {
    // =========================================================================
    // BOOK 5: The Fast Express Train
    // =========================================================================
    case 'train-station':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#DBEAFE" />
          {/* Bright station canopy roof */}
          <polygon points="0,0 400,0 380,68 20,68" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
          {/* Station hanging clock & sign */}
          <rect x="164" y="68" width="72" height="24" rx="6" fill="#1D4ED8" />
          <rect x="176" y="75" width="48" height="10" rx="4" fill="#FFFFFF" />
          <circle cx="96" cy="86" r="18" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
          <line x1="96" y1="86" x2="96" y2="75" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="96" y1="86" x2="105" y2="86" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
          {/* Tracks & Platform */}
          <rect x="0" y="216" width="400" height="84" fill="#CBD5E1" />
          <rect x="0" y="226" width="400" height="10" fill="#FACC15" />
          {/* Sleek Blue-and-White Shinkansen waiting at platform */}
          <g transform="translate(26, 126)">
            <path d="M18 88 L358 88 L358 24 L98 24 C56 24 26 52 12 76 C8 83 12 88 18 88 Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
            {/* Iconic Blue Bullet Stripe */}
            <path d="M14 78 L358 78 L358 58 L40 58 C26 58 18 68 14 78 Z" fill="#2563EB" />
            <path d="M56 38 L108 38 L96 52 L42 52 Z" fill="#0F172A" />
            {/* Passenger windows */}
            {[132, 174, 216, 258, 300].map((wx) => (
              <rect key={wx} x={wx} y="36" width="28" height="16" rx="4" fill="#93C5FD" stroke="#1E40AF" strokeWidth="2" />
            ))}
            {/* Glowing Headlight */}
            <ellipse cx="26" cy="68" rx="6" ry="4" fill="#FEF08A" />
          </g>
        </svg>
      );

    case 'train-engine':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#E0F2FE" />
          {/* Overhead power line */}
          <line x1="0" y1="34" x2="400" y2="34" stroke="#475569" strokeWidth="3.5" />
          {/* Pantograph connecting to electric wire */}
          <path d="M168 106 L194 64 L224 38 L254 64 L232 106" fill="none" stroke="#334155" strokeWidth="4.5" strokeLinejoin="round" />
          <line x1="194" y1="38" x2="254" y2="38" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          {/* Electric lightning sparks! */}
          <polygon points="222,12 208,36 220,36 210,58 238,30 225,30" fill="#FACC15" stroke="#EA580C" strokeWidth="1.8" />
          <polygon points="274,24 264,42 273,42 266,58 286,38 276,38" fill="#38BDF8" />
          {/* Close-up Train Body + Sliding Doors */}
          <rect x="18" y="106" width="364" height="148" rx="16" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3.5" />
          <rect x="18" y="192" width="364" height="34" fill="#2563EB" />
          {/* Sliding Doors Closing */}
          <rect x="148" y="120" width="48" height="122" rx="6" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="2.8" />
          <rect x="200" y="120" width="48" height="122" rx="6" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="2.8" />
          <rect x="158" y="132" width="28" height="44" rx="5" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="210" y="132" width="28" height="44" rx="5" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />
          {/* Green closing arrows */}
          <path d="M124 180 L142 180 M135 173 L142 180 L135 187" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M274 180 L256 180 M263 173 L256 180 L263 187" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Electric hum waves */}
          <path d="M54 150 Q66 140 78 150 T102 150" fill="none" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M292 150 Q304 140 316 150 T340 150" fill="none" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'train-tracks':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#BAE6FD" />
          <path d="M0 170 Q120 132 240 166 T400 154 L400 300 L0 300 Z" fill="#86EFAC" />
          {/* Perspective gleaming steel tracks */}
          <polygon points="0,282 140,186 244,186 400,282" fill="#94A3B8" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={120 - i * 20} y1={196 + i * 16} x2={264 + i * 22} y2={196 + i * 16} stroke="#475569" strokeWidth={3 + i * 0.8} />
          ))}
          <line x1="156" y1="186" x2="42" y2="296" stroke="#F8FAFC" strokeWidth="5" />
          <line x1="228" y1="186" x2="348" y2="296" stroke="#F8FAFC" strokeWidth="5" />
          {/* Whoosh Speed Lines */}
          <line x1="24" y1="74" x2="120" y2="74" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          <line x1="286" y1="92" x2="382" y2="92" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
          <line x1="296" y1="126" x2="388" y2="126" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          {/* Express Train zooming forward! */}
          <g transform="translate(80, 96)">
            <path d="M22 108 L236 108 C258 108 268 90 250 70 L206 24 C194 14 176 12 150 12 L94 12 C64 12 42 26 22 68 Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3.5" />
            <path d="M22 86 L258 86 L250 70 L32 70 Z" fill="#2563EB" />
            <path d="M72 34 L172 34 L190 56 L54 56 Z" fill="#0F172A" />
            <circle cx="60" cy="96" r="7" fill="#FEF08A" />
            <circle cx="212" cy="96" r="7" fill="#FEF08A" />
          </g>
        </svg>
      );

    case 'train-tunnel':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          {/* Dark starry mountain background */}
          <rect width="400" height="300" fill="#1E293B" />
          <path d="M-20 240 L120 38 L280 38 L420 240 Z" fill="#334155" />
          {/* Arched rocky mountain tunnel */}
          <path d="M40 264 L40 132 A160 110 0 0 1 360 132 L360 264 Z" fill="#0F172A" stroke="#64748B" strokeWidth="8" />
          {/* Tunnel ceiling lights */}
          {[110, 200, 290].map((lx) => (
            <g key={lx}>
              <ellipse cx={lx} cy="72" rx="14" ry="5" fill="#FEF08A" />
              <polygon points={`${lx - 10},76 ${lx + 10},76 ${lx + 26},138 ${lx - 26},138`} fill="#FEF08A" opacity="0.14" />
            </g>
          ))}
          {/* Train with warm glowing windows & bright headlight beams */}
          <polygon points="36,196 108,184 108,210 36,232" fill="#FEF08A" opacity="0.32" />
          <g transform="translate(88, 146)">
            <path d="M12 88 L272 88 L272 22 L76 22 C44 22 22 46 8 76 C4 84 8 88 12 88 Z" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="3" />
            <path d="M10 76 L272 76 L272 60 L26 60 Z" fill="#2563EB" />
            {/* Warm Glowing Passenger Windows! */}
            {[94, 134, 174, 214].map((wx) => (
              <rect key={wx} x={wx} y="34" width="28" height="18" rx="4" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
            ))}
            <circle cx="22" cy="68" r="6" fill="#FEF08A" />
          </g>
          <rect x="0" y="236" width="400" height="64" fill="#1E293B" />
          <line x1="20" y1="244" x2="380" y2="244" stroke="#94A3B8" strokeWidth="4" />
        </svg>
      );

    case 'train-arrive':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#DBEAFE" />
          {/* Snowy Mountain Behind City */}
          <polygon points="180,176 290,46 400,176" fill="#60A5FA" />
          <polygon points="256,86 290,46 324,86 306,78 290,92 274,78" fill="#FFFFFF" />
          {/* Cozy City Buildings */}
          <rect x="28" y="114" width="46" height="82" rx="4" fill="#93C5FD" stroke="#2563EB" strokeWidth="2" />
          <rect x="82" y="96" width="54" height="100" rx="4" fill="#BFDBFE" stroke="#2563EB" strokeWidth="2" />
          <rect x="144" y="128" width="44" height="68" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          {/* Snowy City Station Platform + On-Time Clock */}
          <rect x="0" y="196" width="400" height="104" fill="#F1F5F9" />
          <circle cx="330" cy="138" r="24" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3.5" />
          <line x1="330" y1="138" x2="330" y2="122" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
          <line x1="330" y1="138" x2="342" y2="138" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
          {/* Express Train arriving cleanly */}
          <g transform="translate(22, 166)">
            <path d="M12 72 L262 72 L262 20 L66 20 C38 20 18 42 8 64 C5 70 8 72 12 72 Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
            <path d="M10 62 L262 62 L262 48 L24 48 Z" fill="#2563EB" />
            {[86, 126, 166, 206].map((wx) => (
              <rect key={wx} x={wx} y="29" width="26" height="13" rx="3" fill="#93C5FD" />
            ))}
          </g>
          {/* Gentle falling snow */}
          {[[54, 48], [136, 36], [218, 52], [358, 42], [184, 90], [372, 92]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="4" fill="#FFFFFF" />
          ))}
        </svg>
      );

    // =========================================================================
    // BOOK 6: Up in the Sky!
    // =========================================================================
    case 'plane-runway':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#BAE6FD" />
          <rect x="0" y="168" width="400" height="132" fill="#86EFAC" />
          {/* Control tower in background */}
          <rect x="314" y="96" width="22" height="74" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <polygon points="300,96 350,96 342,72 308,72" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="2.5" />
          {/* Wide Airport Runway */}
          <polygon points="84,168 308,168 400,300 0,300" fill="#475569" />
          <line x1="196" y1="176" x2="196" y2="294" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="16 14" />
          {/* Silver Jet rolling onto runway */}
          <g transform="translate(82, 134)">
            {/* Tail fin */}
            <polygon points="18,46 2,6 32,6 54,46" fill="#F06423" stroke="#1E3A8A" strokeWidth="2.5" />
            {/* Fuselage */}
            <path d="M18 68 L216 68 C242 68 256 58 242 46 C228 36 200 34 170 34 L34 34 C16 34 10 52 18 68 Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="3" />
            <path d="M22 58 L244 58 L236 50 L24 50 Z" fill="#2563EB" />
            {/* Cockpit & windows */}
            <path d="M204 42 L226 42 L234 49 L204 49 Z" fill="#0F172A" />
            {[72, 92, 112, 132, 152, 172].map((wx) => (
              <circle key={wx} cx={wx} cy="45" r="3.5" fill="#60A5FA" />
            ))}
            {/* Wing + Engine + Wheels */}
            <polygon points="96,54 156,54 128,82 82,82" fill="#CBD5E1" stroke="#334155" strokeWidth="2.4" />
            <circle cx="118" cy="78" r="7" fill="#1E293B" />
            <circle cx="212" cy="78" r="6" fill="#1E293B" />
          </g>
        </svg>
      );

    case 'plane-cockpit':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          {/* Sky view through panoramic cockpit windows */}
          <rect width="400" height="300" fill="#7DD3FC" />
          <ellipse cx="110" cy="84" rx="46" ry="20" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="300" cy="72" rx="52" ry="22" fill="#FFFFFF" opacity="0.9" />
          {/* Cockpit Window Frame */}
          <path d="M0 0 L400 0 L400 178 L360 154 L360 32 L212 32 L212 148 L188 148 L188 32 L40 32 L40 154 L0 178 Z" fill="#1E293B" />
          {/* Glowing Instrument Panel */}
          <polygon points="0,166 400,166 400,300 0,300" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          {/* 3 Glowing Cockpit Screens */}
          <rect x="34" y="186" width="96" height="68" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="82" cy="220" r="22" fill="none" stroke="#22C55E" strokeWidth="2.2" />
          <line x1="82" y1="220" x2="96" y2="206" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" />

          <rect x="152" y="186" width="96" height="68" rx="8" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="164" y="198" width="72" height="22" fill="#0284C7" />
          <rect x="164" y="220" width="72" height="22" fill="#B45309" />
          <line x1="176" y1="220" x2="224" y2="220" stroke="#FDE047" strokeWidth="3" />

          <rect x="270" y="186" width="96" height="68" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M284 236 L304 214 L324 224 L350 198" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          {/* Glowing indicator lights */}
          {[60, 82, 104, 296, 318, 340].map((bx, i) => (
            <circle key={bx} cx={bx} cy="274" r="6" fill={i % 2 === 0 ? '#4ADE80' : '#FACC15'} />
          ))}
        </svg>
      );

    case 'plane-engines':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#0284C7" />
          {/* Swept Silver Airplane Wing */}
          <polygon points="0,124 346,66 384,96 22,172" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="3.5" />
          {/* Strong Jet Engine Nacelle under wing */}
          <g transform="translate(154, 134)">
            {/* Fiery Jet Thrust Exhaust Plume */}
            <polygon points="-24,18 -134,2 -106,26 -142,46 -24,42" fill="#F97316" />
            <polygon points="-20,24 -94,18 -78,30 -96,40 -20,38" fill="#FEF08A" />
            {/* Engine Casing */}
            <rect x="-24" y="0" width="112" height="58" rx="18" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3.2" />
            <rect x="-24" y="24" width="112" height="14" fill="#2563EB" />
            {/* Spinning Turbofan Intake */}
            <ellipse cx="86" cy="29" rx="16" ry="27" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="86" cy="29" r="6" fill="#F8FAFC" />
          </g>
          {/* Speed Air Streaks */}
          <line x1="22" y1="48" x2="176" y2="48" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <line x1="216" y1="242" x2="372" y2="242" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'plane-islands':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          {/* Airplane cabin interior wall */}
          <rect width="400" height="300" fill="#E2E8F0" />
          {/* Rounded Airplane Passenger Window */}
          <rect x="84" y="20" width="232" height="260" rx="92" fill="#CBD5E1" stroke="#64748B" strokeWidth="6" />
          <clipPath id="planeWinClip">
            <rect x="102" y="36" width="196" height="228" rx="78" />
          </clipPath>
          <g clipPath="url(#planeWinClip)">
            {/* Sparkling blue ocean far below */}
            <rect x="100" y="34" width="200" height="232" fill="#0EA5E9" />
            {/* Green Islands looking like tiny toys */}
            <ellipse cx="164" cy="148" rx="34" ry="20" fill="#FEF08A" />
            <ellipse cx="164" cy="146" rx="26" ry="14" fill="#22C55E" />
            <ellipse cx="242" cy="196" rx="30" ry="16" fill="#FEF08A" />
            <ellipse cx="242" cy="194" rx="22" ry="11" fill="#16A34A" />
            {/* Tiny white toy boat + wake */}
            <polygon points="196,174 206,174 201,168" fill="#FFFFFF" />
            <path d="M188 182 L196 175 L204 182" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.8" />
            {/* Fluffy cloud passing wing tip */}
            <ellipse cx="132" cy="86" rx="34" ry="16" fill="#FFFFFF" opacity="0.9" />
            <ellipse cx="268" cy="108" rx="30" ry="14" fill="#FFFFFF" opacity="0.85" />
          </g>
        </svg>
      );

    case 'plane-land':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sunsetLand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#sunsetLand)" />
          <rect x="0" y="210" width="400" height="90" fill="#475569" />
          <line x1="0" y1="254" x2="400" y2="254" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="24 18" />
          {/* Little white landing smoke puffs under wheels */}
          <circle cx="152" cy="212" r="14" fill="#FFFFFF" opacity="0.85" />
          <circle cx="132" cy="214" r="10" fill="#FFFFFF" opacity="0.7" />
          {/* Airplane gently touching down */}
          <g transform="translate(86, 126) rotate(-5 110 60)">
            <polygon points="20,46 4,4 36,4 58,46" fill="#F06423" stroke="#1E3A8A" strokeWidth="2.5" />
            <path d="M20 68 L224 68 C248 68 260 58 246 46 C232 36 202 34 170 34 L34 34 C16 34 12 52 20 68 Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
            <path d="M22 58 L248 58 L240 50 L24 50 Z" fill="#2563EB" />
            <path d="M208 42 L230 42 L238 49 L208 49 Z" fill="#0F172A" />
            {/* Extended Landing Gear Wheels */}
            <line x1="94" y1="68" x2="94" y2="86" stroke="#1E293B" strokeWidth="4" />
            <circle cx="94" cy="88" r="8" fill="#0F172A" />
            <line x1="204" y1="68" x2="204" y2="84" stroke="#1E293B" strokeWidth="4" />
            <circle cx="204" cy="86" r="7" fill="#0F172A" />
          </g>
        </svg>
      );

    // =========================================================================
    // BOOK 7: Home Run Hero
    // =========================================================================
    case 'ball-helmet':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#E0F2FE" />
          <rect x="0" y="218" width="400" height="82" fill="#86EFAC" />
          {/* Blue Batting Helmet Close-up */}
          <g transform="translate(132, 152)">
            <path d="M-54 12 C-54 -48 54 -48 54 12 L54 34 L-32 34 L-32 54 L-54 54 Z" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="3.5" />
            <path d="M24 12 L84 12 C90 12 88 26 76 26 L24 26 Z" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="3" />
            <ellipse cx="-18" cy="-16" rx="18" ry="8" fill="#60A5FA" opacity="0.65" transform="rotate(-18 -18 -16)" />
            <circle cx="4" cy="-6" r="14" fill="#F97316" />
            <text x="4" y="0" textAnchor="middle" fill="#FFFFFF" fontWeight="bold" fontSize="16" fontFamily="sans-serif">M</text>
          </g>
          {/* Wooden Baseball Bat & Ball */}
          <g transform="translate(284, 154) rotate(22)">
            <path d="M-12 -86 C-12 -96 12 -96 12 -86 L7 62 L13 72 L-13 72 L-7 62 Z" fill="#D99B66" stroke="#78350F" strokeWidth="3" />
            <rect x="-7" y="22" width="14" height="40" fill="#1E3A8A" />
          </g>
          <g transform="translate(314, 212)">
            <circle cx="0" cy="0" r="24" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
            <path d="M-12 -18 Q-2 0 -12 18 M12 -18 Q2 0 12 18" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="4 3" />
          </g>
        </svg>
      );

    case 'ball-stadium':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#93C5FD" />
          {/* Stadium Floodlights */}
          <rect x="44" y="42" width="8" height="110" fill="#475569" />
          <rect x="26" y="26" width="44" height="24" rx="4" fill="#FEF08A" stroke="#334155" strokeWidth="2.5" />
          <rect x="348" y="42" width="8" height="110" fill="#475569" />
          <rect x="330" y="26" width="44" height="24" rx="4" fill="#FEF08A" stroke="#334155" strokeWidth="2.5" />
          {/* Scoreboard showing Final 9th Inning */}
          <rect x="122" y="42" width="156" height="64" rx="10" fill="#1E293B" stroke="#F59E0B" strokeWidth="3.5" />
          <text x="200" y="68" textAnchor="middle" fill="#FDE047" fontWeight="bold" fontSize="15" fontFamily="sans-serif">FINAL INNING · 9</text>
          <text x="200" y="92" textAnchor="middle" fill="#4ADE80" fontWeight="bold" fontSize="16" fontFamily="sans-serif">HOME 4  -  GUEST 4</text>
          {/* Stadium Bleachers & Cheering Crowd Dots */}
          <rect x="0" y="132" width="400" height="72" fill="#CBD5E1" />
          {[0, 1, 2].map((row) =>
            Array.from({ length: 16 }).map((_, col) => (
              <circle
                key={`${row}-${col}`}
                cx={20 + col * 24}
                cy={146 + row * 20}
                r="7"
                fill={['#F97316', '#2563EB', '#EC4899', '#FACC15', '#10B981'][(row + col) % 5]}
              />
            ))
          )}
          {/* Green Outfield Grass & Pennants */}
          <rect x="0" y="204" width="400" height="96" fill="#22C55E" />
          <polygon points="88,128 88,100 116,114" fill="#F97316" />
          <polygon points="312,128 312,100 284,114" fill="#2563EB" />
        </svg>
      );

    case 'ball-pitch':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#BAE6FD" />
          <rect x="0" y="182" width="400" height="118" fill="#4ADE80" />
          {/* Pitcher's dirt mound */}
          <ellipse cx="102" cy="242" rx="76" ry="26" fill="#D99B66" />
          {/* Simplified dynamic pitcher silhouette */}
          <g transform="translate(102, 166)">
            <circle cx="0" cy="-28" r="18" fill="#FDE68A" stroke="#78350F" strokeWidth="2.5" />
            <path d="M-18 -34 Q0 -52 22 -34 L30 -32 L-18 -32 Z" fill="#EF4444" />
            <rect x="-14" y="-8" width="28" height="44" rx="10" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
            <path d="M12 4 L48 -10" stroke="#FDE68A" strokeWidth="9" strokeLinecap="round" />
            <path d="M-10 34 L-26 68 M10 34 L28 66" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
          </g>
          {/* Super-fast zooming baseball with speed trails! */}
          <path d="M168 152 L286 122" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" opacity="0.85" />
          <path d="M188 164 L282 140" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
          <g transform="translate(308, 124)">
            <circle cx="0" cy="0" r="32" fill="#FFFFFF" stroke="#475569" strokeWidth="3" />
            <path d="M-14 -24 Q0 0 -14 24 M14 -24 Q0 0 14 24" fill="none" stroke="#EF4444" strokeWidth="3.5" strokeDasharray="5 4" />
          </g>
        </svg>
      );

    case 'ball-bases':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#22C55E" />
          {/* Baseball Diamond Dirt Path */}
          <polygon points="200,42 326,154 200,264 74,154" fill="none" stroke="#E5A970" strokeWidth="26" strokeLinejoin="round" />
          {/* Glowing Golden Lightning Running Trail */}
          <polyline points="200,256 322,154 200,46 80,154" fill="none" stroke="#FDE047" strokeWidth="8" strokeDasharray="14 8" strokeLinecap="round" />
          {/* 1st, 2nd, 3rd Base & Home Plate */}
          <rect x="312" y="142" width="24" height="24" rx="3" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" transform="rotate(45 324 154)" />
          <rect x="188" y="34" width="24" height="24" rx="3" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" transform="rotate(45 200 46)" />
          <rect x="64" y="142" width="24" height="24" rx="3" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" transform="rotate(45 76 154)" />
          <polygon points="186,252 214,252 214,264 200,276 186,264" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" />
          {/* Base labels */}
          <text x="356" y="160" fill="#FFFFFF" fontWeight="bold" fontSize="15" fontFamily="sans-serif">1st</text>
          <text x="200" y="24" textAnchor="middle" fill="#FFFFFF" fontWeight="bold" fontSize="15" fontFamily="sans-serif">2nd</text>
          <text x="38" y="160" fill="#FFFFFF" fontWeight="bold" fontSize="15" fontFamily="sans-serif">3rd</text>
          {/* Lightning bolt icon in center */}
          <polygon points="210,116 178,162 200,162 188,200 226,148 202,148" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
        </svg>
      );

    case 'ball-home':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#BAE6FD" />
          <rect x="0" y="196" width="400" height="104" fill="#4ADE80" />
          <ellipse cx="200" cy="248" rx="124" ry="34" fill="#E5A970" />
          {/* White Home Plate */}
          <polygon points="172,238 228,238 228,254 200,270 172,254" fill="#FFFFFF" stroke="#334155" strokeWidth="3" />
          {/* Golden Champion Trophy + Cheering Team Caps */}
          <g transform="translate(200, 146)">
            <path d="M-42 -42 L42 -42 L30 14 C24 34 -24 34 -30 14 Z" fill="#FACC15" stroke="#B45309" strokeWidth="3.5" />
            <path d="M-40 -32 C-66 -32 -66 4 -34 4" fill="none" stroke="#B45309" strokeWidth="5" />
            <path d="M40 -32 C66 -32 66 4 34 4" fill="none" stroke="#B45309" strokeWidth="5" />
            <rect x="-10" y="28" width="20" height="28" fill="#EAB308" stroke="#B45309" strokeWidth="3" />
            <rect x="-34" y="54" width="68" height="16" rx="5" fill="#92400E" />
            <polygon points="0,-24 5,-10 20,-10 8,-2 13,12 0,4 -13,12 -8,-2 -20,-10 -5,-10" fill="#FFFBEB" />
          </g>
          {/* Celebration Confetti */}
          {[
            [62, 64, '#F97316'], [114, 48, '#2563EB'], [286, 56, '#EC4899'], [338, 80, '#FACC15'],
            [86, 122, '#10B981'], [316, 134, '#2563EB'], [134, 92, '#FACC15'], [266, 98, '#F97316'],
          ].map(([cx, cy, col], i) => (
            <rect key={i} x={cx as number} y={cy as number} width="12" height="7" rx="2" fill={col as string} transform={`rotate(${i * 25} ${cx} ${cy})`} />
          ))}
        </svg>
      );

    // =========================================================================
    // BOOK 8: Mission to Mars
    // =========================================================================
    case 'mars-launch':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="launchSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#launchSky)" />
          {/* Twinkling Stars */}
          {[[48, 42], [114, 28], [312, 46], [358, 86], [76, 112], [290, 108]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="2.8" fill="#FEF08A" />
          ))}
          {/* Billowing Launch Smoke Clouds */}
          <circle cx="142" cy="276" r="38" fill="#E2E8F0" opacity="0.9" />
          <circle cx="258" cy="276" r="38" fill="#E2E8F0" opacity="0.9" />
          <circle cx="200" cy="284" r="44" fill="#F8FAFC" />
          {/* Blasting Rocket Fire Plume */}
          <polygon points="172,196 228,196 200,282" fill="#F97316" />
          <polygon points="184,196 216,196 200,256" fill="#FEF08A" />
          {/* Tall White & Orange Space Rocket */}
          <g transform="translate(200, 118)">
            <polygon points="-28,44 -54,82 -26,76" fill="#F06423" stroke="#9A3412" strokeWidth="2.5" />
            <polygon points="28,44 54,82 26,76" fill="#F06423" stroke="#9A3412" strokeWidth="2.5" />
            <path d="M0 -84 C26 -54 30 -12 30 76 L-30 76 C-30 -12 -26 -54 0 -84 Z" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
            <path d="M0 -84 C16 -64 24 -46 27 -30 L-27 -30 C-24 -46 -16 -64 0 -84 Z" fill="#F06423" />
            <circle cx="0" cy="6" r="15" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="4" />
            <rect x="-30" y="48" width="60" height="12" fill="#2563EB" />
          </g>
        </svg>
      );

    case 'mars-earth':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#0B1120" />
          {[[34, 44], [98, 28], [268, 36], [352, 68], [52, 232], [336, 242], [186, 48], [364, 158]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 3 : 2} fill="#FEF08A" />
          ))}
          {/* Glowing Blue Earth Marble */}
          <g transform="translate(172, 152)">
            <circle cx="0" cy="0" r="88" fill="#38BDF8" opacity="0.2" />
            <circle cx="0" cy="0" r="70" fill="#2563EB" stroke="#60A5FA" strokeWidth="3" />
            {/* Green continents */}
            <path d="M-38 -26 Q-12 -46 14 -24 Q24 -4 0 12 Q-26 18 -40 -6 Z" fill="#22C55E" />
            <path d="M18 14 Q42 8 50 32 Q32 52 10 38 Z" fill="#16A34A" />
            {/* White swirling clouds */}
            <ellipse cx="-16" cy="-42" rx="22" ry="7" fill="#FFFFFF" opacity="0.82" />
            <ellipse cx="24" cy="4" rx="24" ry="8" fill="#FFFFFF" opacity="0.82" />
            <ellipse cx="-26" cy="36" rx="18" ry="6" fill="#FFFFFF" opacity="0.75" />
          </g>
          {/* Spacecraft cruising past Earth */}
          <g transform="translate(312, 108) rotate(32)">
            <path d="M0 -24 C10 -12 12 8 12 24 L-12 24 C-12 8 -10 -12 0 -24 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <polygon points="-12,12 -22,26 -10,24" fill="#F06423" />
            <polygon points="12,12 22,26 10,24" fill="#F06423" />
            <polygon points="-6,24 6,24 0,40" fill="#FACC15" />
          </g>
        </svg>
      );

    case 'mars-orbit':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#0F172A" />
          {[[44, 42], [116, 26], [332, 48], [362, 232], [68, 252], [292, 268]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="2.5" fill="#FFFFFF" />
          ))}
          {/* Back half of orbit path */}
          <ellipse cx="200" cy="150" rx="148" ry="52" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 8" transform="rotate(-16 200 150)" />
          {/* Dusty Red Planet Mars */}
          <g transform="translate(200, 150)">
            <circle cx="0" cy="0" r="72" fill="#DC5A2B" stroke="#FB923C" strokeWidth="3" />
            {/* Polar ice cap */}
            <path d="M-24 -66 Q0 -52 24 -66 A72 72 0 0 0 -24 -66 Z" fill="#F8FAFC" />
            {/* Dusty craters & canyon marks */}
            <ellipse cx="-24" cy="-10" rx="18" ry="12" fill="#B93E18" opacity="0.65" />
            <ellipse cx="26" cy="22" rx="14" ry="10" fill="#B93E18" opacity="0.65" />
            <path d="M-34 26 Q0 14 38 30" fill="none" stroke="#9A3412" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
          </g>
          {/* Orbiting Spacecraft */}
          <g transform="translate(316, 108) rotate(24)">
            <rect x="-26" y="-5" width="52" height="10" rx="3" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.8" />
            <rect x="-10" y="-12" width="20" height="24" rx="5" fill="#F8FAFC" stroke="#334155" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="4" fill="#F97316" />
          </g>
        </svg>
      );

    case 'mars-crater':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="marsTw" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#marsTw)" />
          <path d="M0 178 Q120 154 240 176 T400 166 L400 300 L0 300 Z" fill="#D96B38" />
          {/* Icy Crater & Ancient Rocks on right */}
          <ellipse cx="312" cy="236" rx="56" ry="20" fill="#9A3412" stroke="#7C2D12" strokeWidth="3" />
          <ellipse cx="312" cy="238" rx="34" ry="11" fill="#BAE6FD" />
          <polygon points="262,218 282,192 302,218" fill="#7C2D12" />
          {/* Glowing Blue Smart Camera Scanner Beam! */}
          <polygon points="186,126 306,216 266,232" fill="#38BDF8" opacity="0.35" />
          {/* Six-Wheeled Solar Mars Rover */}
          <g transform="translate(124, 178)">
            {/* Camera mast */}
            <rect x="44" y="-58" width="8" height="44" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
            <rect x="34" y="-68" width="32" height="18" rx="4" fill="#F8FAFC" stroke="#334155" strokeWidth="2.4" />
            <circle cx="56" cy="-59" r="5" fill="#38BDF8" />
            {/* Solar panel wings */}
            <polygon points="-44,-14 68,-14 58,-28 -34,-28" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2" />
            {/* Rover body */}
            <rect x="-34" y="-14" width="94" height="38" rx="8" fill="#F8FAFC" stroke="#334155" strokeWidth="2.8" />
            <rect x="-24" y="-4" width="74" height="12" fill="#F06423" />
            {/* 3 visible chunky rover wheels */}
            {[-20, 14, 48].map((wx) => (
              <g key={wx} transform={`translate(${wx}, 34)`}>
                <circle cx="0" cy="0" r="14" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
                <circle cx="0" cy="0" r="5" fill="#F59E0B" />
              </g>
            ))}
          </g>
        </svg>
      );

    case 'mars-signal':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#0F172A" />
          {[[48, 36], [142, 24], [248, 42], [68, 126], [358, 134]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="2.5" fill="#FEF08A" />
          ))}
          {/* Red Mars Horizon at bottom-left */}
          <path d="M0 218 Q130 194 252 248 L252 300 L0 300 Z" fill="#C2410C" />
          {/* Rover Dish Antenna Beaming Signals */}
          <g transform="translate(88, 212)">
            <rect x="-24" y="-6" width="52" height="24" rx="6" fill="#F8FAFC" stroke="#334155" strokeWidth="2.4" />
            <circle cx="-12" cy="24" r="9" fill="#1E293B" />
            <circle cx="16" cy="24" r="9" fill="#1E293B" />
            {/* Satellite Dish */}
            <path d="M6 -24 A20 20 0 0 0 28 -4" fill="none" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" />
            <line x1="16" y1="-14" x2="28" y2="-26" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="29" cy="-27" r="4" fill="#FDE047" />
          </g>
          {/* Glowing Radio Signal Arcs Beaming Across Space to Earth */}
          {[1, 2, 3, 4].map((step) => (
            <path
              key={step}
              d={`M${116 + step * 34},${182 - step * 22} A${18 + step * 8},${18 + step * 8} 0 0 1 ${142 + step * 34},${202 - step * 22}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity={1 - step * 0.14}
            />
          ))}
          {/* Glowing Blue Earth receiving science photos */}
          <g transform="translate(316, 78)">
            <circle cx="0" cy="0" r="52" fill="#38BDF8" opacity="0.22" />
            <circle cx="0" cy="0" r="40" fill="#2563EB" stroke="#93C5FD" strokeWidth="2.5" />
            <path d="M-20 -12 Q0 -26 14 -10 Q16 8 -6 14 Q-22 10 -20 -12 Z" fill="#22C55E" />
            <ellipse cx="14" cy="18" rx="12" ry="7" fill="#16A34A" />
          </g>
        </svg>
      );

    // =========================================================================
    // BOOK 9: Mystery of the Black Hole (Space & Black Hole Science)
    // =========================================================================
    case 'bh-telescope':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="bhObsSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#050816" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bhObsSky)" />
          {/* Twinkling Starfield */}
          {[[38, 34], [92, 58], [154, 24], [218, 46], [356, 38], [372, 118], [58, 122], [140, 108]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 2.5 : 1.8} fill="#FEF08A" />
          ))}
          {/* Distant Spiral Galaxy with Mysterious Golden Core */}
          <g transform="translate(292, 78) rotate(-18)">
            <ellipse cx="0" cy="0" rx="64" ry="26" fill="#818CF8" opacity="0.22" />
            <ellipse cx="0" cy="0" rx="44" ry="17" fill="none" stroke="#C084FC" strokeWidth="3" strokeDasharray="16 8" />
            <ellipse cx="0" cy="0" rx="22" ry="9" fill="#F59E0B" opacity="0.85" />
            <circle cx="0" cy="0" r="6" fill="#020617" stroke="#FDE047" strokeWidth="2" />
          </g>
          {/* Telescope Sight Cone */}
          <polygon points="164,148 258,56 326,98" fill="#38BDF8" opacity="0.14" />
          {/* Observatory Dome Silhouette */}
          <path d="M0 242 Q200 198 400 242 L400 300 L0 300 Z" fill="#1E293B" />
          <path d="M18 252 A112 96 0 0 1 224 252 Z" fill="#334155" stroke="#64748B" strokeWidth="3" />
          {/* Giant Space Telescope Tube */}
          <g transform="translate(128, 186) rotate(-32)">
            <rect x="-14" y="-18" width="92" height="36" rx="8" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="3" />
            <rect x="18" y="-18" width="18" height="36" fill="#2563EB" />
            <rect x="74" y="-22" width="12" height="44" rx="4" fill="#F59E0B" />
            <ellipse cx="86" cy="0" rx="5" ry="18" fill="#38BDF8" />
          </g>
          <rect x="116" y="196" width="18" height="58" rx="4" fill="#475569" />
          {/* Young Explorer Michael looking up in awe */}
          <g transform="translate(82, 224)">
            <circle cx="0" cy="-16" r="14" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.4" />
            <path d="M-14 -20 Q0 -34 14 -20 Z" fill="#2563EB" />
            <rect x="-12" y="-2" width="24" height="32" rx="8" fill="#3B82F6" />
          </g>
        </svg>
      );

    case 'bh-starship':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="nebulaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#090D24" />
              <stop offset="55%" stopColor="#31104F" />
              <stop offset="100%" stopColor="#0F294A" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#nebulaBg)" />
          {/* Colorful Nebula Gas Clouds */}
          <ellipse cx="104" cy="78" rx="76" ry="38" fill="#A855F7" opacity="0.26" />
          <ellipse cx="308" cy="218" rx="88" ry="42" fill="#38BDF8" opacity="0.24" />
          <ellipse cx="268" cy="66" rx="62" ry="28" fill="#EC4899" opacity="0.2" />
          {/* Bright Stars */}
          {[[46, 48], [138, 36], [234, 48], [348, 64], [62, 236], [176, 256], [354, 152]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 3.2 : 2.2} fill="#FEF08A" />
          ))}
          {/* Sleek Silver Starship */}
          <g transform="translate(204, 154) rotate(-10)">
            {/* Thruster flame */}
            <polygon points="-112,-14 -168,0 -112,14" fill="#38BDF8" opacity="0.85" />
            <polygon points="-112,-7 -144,0 -112,7" fill="#FEF08A" />
            {/* Swept wings */}
            <polygon points="-58,-24 -96,-68 -12,-26" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="2.8" />
            <polygon points="-58,24 -96,68 -12,26" fill="#CBD5E1" stroke="#1E3A8A" strokeWidth="2.8" />
            {/* Hull */}
            <path d="M-112 -24 L42 -24 C86 -24 114 -10 122 0 C114 10 86 24 42 24 L-112 24 Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="3.2" />
            <rect x="-96" y="-7" width="128" height="14" rx="5" fill="#F97316" />
            {/* Glowing Cockpit Dome */}
            <ellipse cx="58" cy="-4" rx="28" ry="15" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="2.8" />
            <ellipse cx="64" cy="-8" rx="12" ry="5" fill="#E0F2FE" />
          </g>
        </svg>
      );

    case 'bh-disk':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#050714" />
          {[[32, 42], [88, 28], [344, 40], [366, 248], [48, 256], [134, 268], [296, 26]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="2.3" fill="#FFFFFF" opacity="0.9" />
          ))}
          {/* Outer Warm Glow Halo */}
          <circle cx="200" cy="150" r="108" fill="#F97316" opacity="0.16" />
          <circle cx="200" cy="150" r="82" fill="#FACC15" opacity="0.2" />
          {/* Gravitational-Lensed Upper & Lower Golden Arch */}
          <ellipse cx="200" cy="150" rx="76" ry="68" fill="none" stroke="#FB923C" strokeWidth="14" opacity="0.65" />
          <ellipse cx="200" cy="150" rx="70" ry="62" fill="none" stroke="#FDE047" strokeWidth="6" opacity="0.9" />
          {/* Swirling Accretion Disk (Back + Pitch-Black Shadow + Front Ring) */}
          <g transform="rotate(-14 200 150)">
            <ellipse cx="200" cy="150" rx="156" ry="38" fill="none" stroke="#EA580C" strokeWidth="22" opacity="0.72" />
            <ellipse cx="200" cy="150" rx="136" ry="30" fill="none" stroke="#FACC15" strokeWidth="12" />
            <ellipse cx="200" cy="150" rx="118" ry="23" fill="none" stroke="#FEF9C3" strokeWidth="5" />
          </g>
          {/* Pitch-Black Event Horizon Sphere */}
          <circle cx="200" cy="150" r="46" fill="#000000" stroke="#FDE047" strokeWidth="3.5" />
          {/* Front Crossing Hot Gas Ribbon */}
          <path
            d="M54 176 Q200 206 346 138"
            fill="none"
            stroke="#FDBA74"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M66 175 Q200 202 336 140"
            fill="none"
            stroke="#FEF9C3"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'bh-horizon':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#060919" />
          {/* Curved Gravity Grid Funnel Lines */}
          {[72, 102, 134].map((r, idx) => (
            <circle
              key={r}
              cx="210"
              cy="152"
              r={r}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.8"
              strokeDasharray="6 8"
              opacity={0.48 - idx * 0.1}
            />
          ))}
          {/* Light Beams Spiraling Inward Under Strong Gravity! */}
          <path d="M24 52 Q132 48 168 116" fill="none" stroke="#FEF08A" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M376 68 Q286 72 252 122" fill="none" stroke="#FEF08A" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M44 244 Q140 232 174 184" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          <path d="M364 238 Q278 228 244 182" fill="none" stroke="#F472B6" strokeWidth="4" strokeLinecap="round" />
          {/* Photon sparkles being pulled inward */}
          {[[96, 58], [142, 86], [316, 78], [272, 102], [108, 232], [308, 226]].map(([lx, ly], i) => (
            <circle key={i} cx={lx} cy={ly} r="4.5" fill="#FEF9C3" />
          ))}
          {/* Black Hole Center & Photon Ring */}
          <circle cx="210" cy="152" r="56" fill="#F97316" opacity="0.28" />
          <circle cx="210" cy="152" r="46" fill="#000000" stroke="#FACC15" strokeWidth="4.5" />
          <circle cx="210" cy="152" r="38" fill="none" stroke="#FB923C" strokeWidth="2" opacity="0.7" />
        </svg>
      );

    case 'bh-jets':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#050816" />
          {[[36, 46], [82, 134], [344, 58], [362, 186], [56, 252], [326, 258]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="2.4" fill="#FEF08A" />
          ))}
          {/* Safe Outer Orbit Ring */}
          <ellipse cx="214" cy="152" rx="164" ry="86" fill="none" stroke="#22C55E" strokeWidth="2.8" strokeDasharray="9 8" opacity="0.8" />
          {/* Twin Relativistic Plasma Beams Shooting into Space! */}
          <polygon points="204,118 224,118 256,0 172,0" fill="#38BDF8" opacity="0.45" />
          <polygon points="209,118 219,118 236,0 192,0" fill="#E0F2FE" opacity="0.9" />
          <polygon points="204,186 224,186 256,300 172,300" fill="#38BDF8" opacity="0.45" />
          <polygon points="209,186 219,186 236,300 192,300" fill="#E0F2FE" opacity="0.9" />
          {/* Glowing Accretion Disk & Black Hole */}
          <ellipse cx="214" cy="152" rx="92" ry="26" fill="none" stroke="#F97316" strokeWidth="14" transform="rotate(-10 214 152)" />
          <ellipse cx="214" cy="152" rx="80" ry="20" fill="none" stroke="#FDE047" strokeWidth="5" transform="rotate(-10 214 152)" />
          <circle cx="214" cy="152" r="34" fill="#000000" stroke="#FACC15" strokeWidth="3.5" />
          {/* Michael's Starship Cruising Safely Along the Green Safe Orbit */}
          <g transform="translate(66, 118) rotate(-24)">
            <path d="M-28 -10 L18 -10 C30 -10 38 -4 42 0 C38 4 30 10 18 10 L-28 10 Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="2.4" />
            <polygon points="-16,-10 -28,-24 -4,-10" fill="#F97316" />
            <polygon points="-16,10 -28,24 -4,10" fill="#F97316" />
            <ellipse cx="18" cy="-2" rx="9" ry="5" fill="#38BDF8" />
          </g>
        </svg>
      );

    case 'bh-discover':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#0B132B" />
          {[[44, 38], [136, 26], [244, 42], [356, 36], [52, 186]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="2.4" fill="#FEF08A" />
          ))}
          {/*Cute Robot Space Probe Beaming First Black Hole Map */}
          <g transform="translate(106, 108)">
            <rect x="-56" y="-10" width="34" height="20" rx="3" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
            <rect x="22" y="-10" width="34" height="20" rx="3" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
            <circle cx="0" cy="0" r="24" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
            <circle cx="6" cy="-2" r="10" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="2.5" />
            <line x1="0" y1="-24" x2="0" y2="-40" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="0" cy="-43" r="5" fill="#FDE047" />
          </g>
          {/* Signal waves */}
          {[1, 2, 3].map((s) => (
            <path
              key={s}
              d={`M${142 + s * 28},${116 + s * 12} A24,24 0 0 1 ${156 + s * 28},${138 + s * 12}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          {/* Science Control Screen on Earth Showing the Golden Black Hole Map! */}
          <g transform="translate(216, 128)">
            <rect x="0" y="0" width="156" height="106" rx="14" fill="#1E293B" stroke="#38BDF8" strokeWidth="3.5" />
            <ellipse cx="78" cy="52" rx="46" ry="18" fill="none" stroke="#F97316" strokeWidth="8" transform="rotate(-12 78 52)" />
            <circle cx="78" cy="52" r="18" fill="#000000" stroke="#FDE047" strokeWidth="3" />
            {/* Cheering Scientists */}
            <circle cx="34" cy="134" r="13" fill="#FDE68A" />
            <rect x="22" y="147" width="24" height="28" rx="6" fill="#F8FAFC" />
            <circle cx="122" cy="134" r="13" fill="#FDE68A" />
            <rect x="110" y="147" width="24" height="28" rx="6" fill="#38BDF8" />
          </g>
        </svg>
      );

    case 'bh-wormhole':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="wormholeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#090D24" />
              <stop offset="50%" stopColor="#3B0764" />
              <stop offset="100%" stopColor="#082F49" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#wormholeGrad)" />
          {/* Swirling Star-Bridge Portal Rings */}
          {[118, 92, 68, 46].map((r, i) => (
            <circle
              key={r}
              cx="210"
              cy="150"
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? '#38BDF8' : '#C084FC'}
              strokeWidth={6 - i}
              strokeDasharray={i % 2 === 0 ? '20 10' : undefined}
              opacity={0.85}
            />
          ))}
          <circle cx="210" cy="150" r="28" fill="#FEF9C3" />
          {/* Starship Surfing the Gravity Slingshot / Star Bridge */}
          <g transform="translate(116, 158) rotate(-14)">
            <polygon points="-44,-8 -74,0 -44,8" fill="#FACC15" />
            <path d="M-44 -14 L24 -14 C44 -14 56 -5 60 0 C56 5 44 14 24 14 L-44 14 Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="2.8" />
            <ellipse cx="28" cy="-3" rx="12" ry="6" fill="#38BDF8" />
          </g>
        </svg>
      );

    default:
      return null;
  }
}

