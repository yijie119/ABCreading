import React from 'react';

/** Reusable cute round white bunny head in Chiikawa/storybook style */
const CuteBunny: React.FC<{ cx: number; cy: number; scale?: number; blush?: boolean; apron?: boolean }> = ({
  cx,
  cy,
  scale = 1,
  blush = true,
  apron = false,
}) => (
  <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
    {/* Ears */}
    <ellipse cx="-16" cy="-42" rx="9" ry="24" fill="#FFFDF9" stroke="#7A5A58" strokeWidth="2.4" transform="rotate(-10 -16 -42)" />
    <ellipse cx="-16" cy="-42" rx="4.5" ry="16" fill="#FBCFE8" transform="rotate(-10 -16 -42)" />
    <ellipse cx="16" cy="-42" rx="9" ry="24" fill="#FFFDF9" stroke="#7A5A58" strokeWidth="2.4" transform="rotate(10 16 -42)" />
    <ellipse cx="16" cy="-42" rx="4.5" ry="16" fill="#FBCFE8" transform="rotate(10 16 -42)" />
    {/* Body */}
    <ellipse cx="0" cy="30" rx="28" ry="24" fill="#FFFDF9" stroke="#7A5A58" strokeWidth="2.4" />
    {apron && (
      <path d="M-20 18 Q0 24 20 18 L24 46 Q0 52 -24 46 Z" fill="#F9A8D4" stroke="#BE4B7B" strokeWidth="1.8" />
    )}
    {/* Head */}
    <ellipse cx="0" cy="-6" rx="31" ry="26" fill="#FFFDF9" stroke="#7A5A58" strokeWidth="2.4" />
    {/* Eyes */}
    <circle cx="-11" cy="-8" r="3.4" fill="#3B2322" />
    <circle cx="-12.2" cy="-9.2" r="1.1" fill="#FFFFFF" />
    <circle cx="11" cy="-8" r="3.4" fill="#3B2322" />
    <circle cx="9.8" cy="-9.2" r="1.1" fill="#FFFFFF" />
    {/* Blush */}
    {blush && (
      <>
        <ellipse cx="-19" cy="-2" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.65" />
        <ellipse cx="19" cy="-2" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.65" />
      </>
    )}
    {/* Mouth */}
    <path d="M-4 -1 Q0 3 4 -1" fill="none" stroke="#5C3B3A" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M0 -3 L0 0" stroke="#5C3B3A" strokeWidth="1.8" strokeLinecap="round" />
    {/* Little pink bow on chef ear */}
    {apron && (
      <g transform="translate(13, -27) rotate(18)">
        <ellipse cx="-5" cy="0" rx="5.5" ry="3.5" fill="#F472B6" stroke="#BE4B7B" strokeWidth="1.2" />
        <ellipse cx="5" cy="0" rx="5.5" ry="3.5" fill="#F472B6" stroke="#BE4B7B" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="2.4" fill="#FDE047" />
      </g>
    )}
  </g>
);

/** Reusable cute pastel-goth Kuromi-inspired white kitten */
const CoolKitty: React.FC<{ cx: number; cy: number; scale?: number; withBow?: boolean }> = ({
  cx,
  cy,
  scale = 1,
  withBow = true,
}) => (
  <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
    {/* Jester hood flaps */}
    <path
      d="M-32 -12 Q-52 -46 -64 -26 Q-56 -8 -32 4 Z"
      fill="#C4B5FD"
      stroke="#3B254D"
      strokeWidth="2.4"
    />
    <path
      d="M32 -12 Q52 -46 64 -26 Q56 -8 32 4 Z"
      fill="#312445"
      stroke="#1F162E"
      strokeWidth="2.4"
    />
    {/* Little golden stars at hood tips */}
    <circle cx="-63" cy="-25" r="5" fill="#FDE047" stroke="#A16207" strokeWidth="1.3" />
    <circle cx="63" cy="-25" r="5" fill="#FDE047" stroke="#A16207" strokeWidth="1.3" />
    {/* Hood dome */}
    <path d="M-34 2 C-34 -34 34 -34 34 2 Z" fill="#4C356E" stroke="#2D1B46" strokeWidth="2.4" />
    {/* Body */}
    <ellipse cx="0" cy="36" rx="26" ry="22" fill="#FFFDFD" stroke="#4A3356" strokeWidth="2.4" />
    {/* Kitten Face */}
    <ellipse cx="0" cy="2" rx="28" ry="23" fill="#FFFDFD" stroke="#4A3356" strokeWidth="2.4" />
    {/* Big sparkly eyes */}
    <ellipse cx="-11" cy="0" rx="4.2" ry="5" fill="#2D1B46" />
    <circle cx="-12.5" cy="-2" r="1.6" fill="#FFFFFF" />
    <ellipse cx="11" cy="0" rx="4.2" ry="5" fill="#2D1B46" />
    <circle cx="9.5" cy="-2" r="1.6" fill="#FFFFFF" />
    {/* Pink blush */}
    <ellipse cx="-19" cy="6" rx="5" ry="2.8" fill="#F9A8D4" opacity="0.7" />
    <ellipse cx="19" cy="6" rx="5" ry="2.8" fill="#F9A8D4" opacity="0.7" />
    {/* Cute cat smile */}
    <path d="M-5 7 Q-2 11 0 7 Q2 11 5 7" fill="none" stroke="#4A3356" strokeWidth="2.2" strokeLinecap="round" />
    {/* Pink Ribbon Bow */}
    {withBow && (
      <g transform="translate(0, 26)">
        <path d="M-2 -1 L-18 -9 L-16 9 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="1.8" />
        <path d="M2 -1 L18 -9 L16 9 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="1.8" />
        <circle cx="0" cy="0" r="5" fill="#F9A8D4" stroke="#9D174D" strokeWidth="1.8" />
        <circle cx="0" cy="10" r="4" fill="#FDE047" stroke="#A16207" strokeWidth="1.3" />
      </g>
    )}
  </g>
);

const CozyKitchenBg: React.FC = () => (
  <>
    <rect width="400" height="300" fill="#FFF6EA" />
    {/* Kitchen window */}
    <rect x="262" y="24" width="106" height="92" rx="10" fill="#DFF4FF" stroke="#D99B66" strokeWidth="6" />
    <line x1="315" y1="24" x2="315" y2="116" stroke="#D99B66" strokeWidth="4" />
    <line x1="262" y1="70" x2="368" y2="70" stroke="#D99B66" strokeWidth="4" />
    <circle cx="342" cy="46" r="12" fill="#FDE047" />
    {/* Wooden wall shelf */}
    <rect x="26" y="64" width="160" height="10" rx="4" fill="#D99B66" />
    <rect x="44" y="34" width="22" height="30" rx="5" fill="#FBCFE8" stroke="#BE4B7B" strokeWidth="1.8" />
    <rect x="76" y="40" width="20" height="24" rx="5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="1.8" />
    <rect x="108" y="32" width="24" height="32" rx="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.8" />
    {/* Wooden kitchen table */}
    <rect x="0" y="198" width="400" height="102" fill="#E8B886" />
    <rect x="0" y="194" width="400" height="12" fill="#D59A62" />
  </>
);

export function renderLucyScene(sceneKey: string): React.ReactNode | null {
  switch (sceneKey) {
    // =========================================================================
    // BOOK 1: Yummy Strawberry Cake
    // =========================================================================
    case 'cake-bowl':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <CozyKitchenBg />
          <CuteBunny cx={120} cy={172} scale={1.08} apron />
          {/* Big ceramic polka-dot mixing bowl */}
          <g transform="translate(262, 198)">
            <ellipse cx="0" cy="42" rx="64" ry="12" fill="#B87A44" opacity="0.35" />
            <path d="M-76 -18 C-76 46 76 46 76 -18 Z" fill="#FDE2EE" stroke="#BE4B7B" strokeWidth="3.2" />
            <ellipse cx="0" cy="-18" rx="76" ry="16" fill="#FFFDF9" stroke="#BE4B7B" strokeWidth="3" />
            <circle cx="-38" cy="10" r="6" fill="#F472B6" />
            <circle cx="0" cy="22" r="6.5" fill="#F472B6" />
            <circle cx="38" cy="10" r="6" fill="#F472B6" />
            {/* Wooden spoon sticking out */}
            <rect x="26" y="-68" width="10" height="58" rx="5" fill="#C68642" stroke="#784421" strokeWidth="2" transform="rotate(24 26 -18)" />
            <ellipse cx="52" cy="-64" rx="12" ry="16" fill="#D49552" stroke="#784421" strokeWidth="2" transform="rotate(24 52 -64)" />
          </g>
        </svg>
      );

    case 'cake-eggs':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <CozyKitchenBg />
          <CuteBunny cx={112} cy={170} scale={1.02} apron />
          {/* Woven basket with EXACTLY TWO fresh eggs */}
          <g transform="translate(268, 210)">
            <ellipse cx="0" cy="36" rx="76" ry="14" fill="#B87A44" opacity="0.35" />
            {/* Straw nest */}
            <ellipse cx="0" cy="-2" rx="64" ry="20" fill="#FDE68A" stroke="#CA8A04" strokeWidth="2.2" />
            {/* Egg 1 */}
            <g transform="translate(-26, -24) rotate(-8)">
              <ellipse cx="0" cy="0" rx="22" ry="29" fill="#FFF9ED" stroke="#B47B46" strokeWidth="2.8" />
              <ellipse cx="-7" cy="-9" rx="5" ry="9" fill="#FFFFFF" opacity="0.85" />
              <circle cx="7" cy="6" r="2.2" fill="#D9A773" />
              <circle cx="-4" cy="12" r="1.8" fill="#D9A773" />
            </g>
            {/* Egg 2 */}
            <g transform="translate(24, -22) rotate(10)">
              <ellipse cx="0" cy="0" rx="22" ry="29" fill="#FFF3E0" stroke="#B47B46" strokeWidth="2.8" />
              <ellipse cx="-7" cy="-9" rx="5" ry="9" fill="#FFFFFF" opacity="0.85" />
              <circle cx="6" cy="4" r="2" fill="#D9A773" />
              <circle cx="0" cy="13" r="2.2" fill="#D9A773" />
            </g>
            {/* Basket rim */}
            <path d="M-70 -2 C-66 40 66 40 70 -2 Z" fill="#D49552" stroke="#854D1E" strokeWidth="3" />
            <path d="M-54 14 L54 14 M-42 26 L42 26" stroke="#854D1E" strokeWidth="2.2" />
            {/* Sparkles emphasizing "fresh" */}
            <path d="M-66 -46 L-62 -56 L-58 -46 L-48 -42 L-58 -38 L-62 -28 L-66 -38 L-76 -42 Z" fill="#FACC15" />
            <path d="M62 -52 L65 -60 L68 -52 L76 -49 L68 -46 L65 -38 L62 -46 L54 -49 Z" fill="#FACC15" />
          </g>
        </svg>
      );

    case 'cake-berry':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <CozyKitchenBg />
          <CuteBunny cx={125} cy={175} scale={1.06} apron />
          {/* Big glossy red strawberry on a plate */}
          <g transform="translate(272, 185)">
            <ellipse cx="0" cy="60" rx="72" ry="15" fill="#FFFFFF" stroke="#E2B4C8" strokeWidth="3" />
            {/* Strawberry body */}
            <path
              d="M0 -46 C44 -46 56 -6 38 28 C24 54 10 60 0 60 C-10 60 -24 54 -38 28 C-56 -6 -44 -46 0 -46 Z"
              fill="#EF4444"
              stroke="#991B1B"
              strokeWidth="3.2"
            />
            {/* Gloss highlight */}
            <ellipse cx="-20" cy="-14" rx="9" ry="18" fill="#FCA5A5" opacity="0.65" transform="rotate(-18 -20 -14)" />
            {/* Golden strawberry seeds */}
            {[
              [-14, -22], [12, -24], [24, -4], [0, -2], [-22, 6],
              [14, 18], [-10, 26], [4, 38], [22, 24], [-2, 16],
            ].map(([sx, sy], i) => (
              <ellipse key={i} cx={sx} cy={sy} rx="2.6" ry="4" fill="#FEF08A" />
            ))}
            {/* Leafy green crown */}
            <path
              d="M0 -44 L-32 -54 L-16 -38 L-34 -32 L-10 -30 L0 -20 L10 -30 L34 -32 L16 -38 L32 -54 Z"
              fill="#22C55E"
              stroke="#15803D"
              strokeWidth="2.4"
            />
            <path d="M0 -46 Q4 -62 12 -66" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'cake-cream':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <CozyKitchenBg />
          <CuteBunny cx={112} cy={175} scale={1.04} apron />
          {/* Soft white fluffy whipped cream cloud in pink bowl + whisk */}
          <g transform="translate(264, 198)">
            {/* Fluffy cream swirl */}
            <path
              d="M-60 -16 C-68 -48 -30 -64 -8 -58 C4 -88 38 -82 32 -52 C64 -52 68 -24 58 -14 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="3"
            />
            <path d="M-24 -36 Q4 -48 24 -32" fill="none" stroke="#E2E8F0" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M-12 -54 Q8 -64 20 -52" fill="none" stroke="#E2E8F0" strokeWidth="2.8" strokeLinecap="round" />
            {/* Pink mixing bowl */}
            <path d="M-72 -16 C-70 42 70 42 72 -16 Z" fill="#F9A8D4" stroke="#BE4B7B" strokeWidth="3" />
            {/* Whisk */}
            <g transform="translate(46, -74) rotate(28)">
              <rect x="-5" y="-34" width="10" height="44" rx="5" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
              <ellipse cx="0" cy="28" rx="14" ry="22" fill="none" stroke="#64748B" strokeWidth="2.5" />
              <ellipse cx="0" cy="28" rx="7" ry="22" fill="none" stroke="#64748B" strokeWidth="2" />
            </g>
            {/* Floating cream puffs */}
            <circle cx="-64" cy="-64" r="6" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
            <circle cx="-46" cy="-78" r="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
          </g>
        </svg>
      );

    // =========================================================================
    // BOOK 2: Fluffy Friends Picnic
    // =========================================================================
    case 'picnic-sun':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#FEF9C3" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#sunSky)" />
          {/* Smiling bright sun */}
          <g transform="translate(200, 96)">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="-56"
                x2="0"
                y2="-74"
                stroke="#F59E0B"
                strokeWidth="6"
                strokeLinecap="round"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="46" fill="#FDE047" stroke="#F59E0B" strokeWidth="4" />
            <circle cx="-14" cy="-6" r="4.2" fill="#78350F" />
            <circle cx="14" cy="-6" r="4.2" fill="#78350F" />
            <ellipse cx="-24" cy="4" rx="6" ry="3.5" fill="#FB7185" opacity="0.55" />
            <ellipse cx="24" cy="4" rx="6" ry="3.5" fill="#FB7185" opacity="0.55" />
            <path d="M-12 8 Q0 20 12 8" fill="none" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          {/* Fluffy clouds */}
          <g fill="#FFFFFF" opacity="0.95">
            <ellipse cx="70" cy="70" rx="34" ry="18" />
            <ellipse cx="94" cy="64" rx="24" ry="16" />
            <ellipse cx="332" cy="82" rx="32" ry="16" />
            <ellipse cx="310" cy="78" rx="22" ry="14" />
          </g>
          {/* Green meadow hills + blossoms */}
          <path d="M0 208 Q100 165 215 204 T400 188 L400 300 L0 300 Z" fill="#86EFAC" />
          <path d="M0 236 Q140 206 280 232 T400 222 L400 300 L0 300 Z" fill="#4ADE80" />
          {/* Little cherry blossom tree on left */}
          <rect x="44" y="176" width="16" height="58" rx="6" fill="#8B5A2B" />
          <circle cx="52" cy="160" r="34" fill="#FBCFE8" />
          <circle cx="30" cy="172" r="22" fill="#F9A8D4" />
          <circle cx="74" cy="170" r="22" fill="#F9A8D4" />
        </svg>
      );

    case 'picnic-bunny':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#E0F7FA" />
          <path d="M0 190 Q200 164 400 190 L400 300 L0 300 Z" fill="#A7F3D0" />
          {/* Blue checkered picnic blanket */}
          <polygon points="48,266 112,196 346,196 376,266" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="3" />
          <line x1="150" y1="196" x2="120" y2="266" stroke="#93C5FD" strokeWidth="14" opacity="0.5" />
          <line x1="230" y1="196" x2="230" y2="266" stroke="#93C5FD" strokeWidth="14" opacity="0.5" />
          <line x1="300" y1="196" x2="326" y2="266" stroke="#93C5FD" strokeWidth="14" opacity="0.5" />
          {/* Bunny holding a big rice ball (onigiri) */}
          <CuteBunny cx={196} cy={160} scale={1.3} />
          {/* Big yummy rice ball (onigiri) */}
          <g transform="translate(196, 198)">
            <path d="M0 -34 Q28 -16 32 16 Q32 28 0 28 Q-32 28 -32 16 Q-28 -16 0 -34 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.8" />
            <rect x="-15" y="4" width="30" height="24" rx="4" fill="#1E293B" />
            {/* Cute bunny paws holding it */}
            <circle cx="-26" cy="8" r="10" fill="#FFFDF9" stroke="#7A5A58" strokeWidth="2.2" />
            <circle cx="26" cy="8" r="10" fill="#FFFDF9" stroke="#7A5A58" strokeWidth="2.2" />
          </g>
        </svg>
      );

    case 'picnic-cat':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#FEF3C7" />
          <path d="M0 192 Q200 170 400 192 L400 300 L0 300 Z" fill="#BBF7D0" />
          <polygon points="44,272 104,200 340,200 374,272" fill="#FCE7F3" stroke="#F472B6" strokeWidth="3" />
          {/* Cream Tabby Cat */}
          <g transform="translate(154, 168)">
            <polygon points="-32,-20 -26,-56 -4,-30" fill="#FDE68A" stroke="#784421" strokeWidth="2.6" />
            <polygon points="32,-20 26,-56 4,-30" fill="#FDE68A" stroke="#784421" strokeWidth="2.6" />
            <ellipse cx="0" cy="40" rx="34" ry="28" fill="#FEF3C7" stroke="#784421" strokeWidth="2.6" />
            <ellipse cx="0" cy="-4" rx="38" ry="30" fill="#FEF3C7" stroke="#784421" strokeWidth="2.6" />
            {/* Forehead tabby stripes */}
            <path d="M-8 -30 L-6 -20 M0 -33 L0 -20 M8 -30 L6 -20" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
            <circle cx="-13" cy="-5" r="3.8" fill="#451A03" />
            <circle cx="13" cy="-5" r="3.8" fill="#451A03" />
            <ellipse cx="-22" cy="2" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <ellipse cx="22" cy="2" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <path d="M-5 4 Q0 9 5 4" fill="none" stroke="#451A03" strokeWidth="2.4" strokeLinecap="round" />
            {/* Whiskers */}
            <path d="M-30 0 L-46 -4 M-30 6 L-46 8 M30 0 L46 -4 M30 6 L46 8" stroke="#784421" strokeWidth="2" strokeLinecap="round" />
          </g>
          {/* Cozy floral teapot & steaming sweet teacup */}
          <g transform="translate(274, 204)">
            {/* Teapot */}
            <circle cx="24" cy="-8" r="28" fill="#FFFDF9" stroke="#D97706" strokeWidth="2.8" />
            <path d="M52 -16 Q70 -16 66 2 Q62 14 48 10" fill="none" stroke="#D97706" strokeWidth="4" />
            <path d="M-2 -8 L-18 -20" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
            <circle cx="24" cy="-38" r="7" fill="#F472B6" />
            {/* Teacup */}
            <path d="M-54 -4 L-16 -4 L-22 22 L-48 22 Z" fill="#FFFDF9" stroke="#BE4B7B" strokeWidth="2.6" />
            <ellipse cx="-35" cy="-4" rx="19" ry="5" fill="#F59E0B" />
            {/* Warm aroma steam curls */}
            <path d="M-40 -16 Q-46 -28 -38 -38" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M-28 -18 Q-22 -30 -30 -42" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'picnic-bear':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#E0F2FE" />
          <path d="M0 192 Q200 172 400 192 L400 300 L0 300 Z" fill="#86EFAC" />
          <polygon points="56,272 110,204 338,204 374,272" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="3" />
          {/* Adorable round brown baby bear */}
          <g transform="translate(178, 168)">
            <circle cx="-30" cy="-32" r="15" fill="#B47B46" stroke="#6B4226" strokeWidth="2.6" />
            <circle cx="-30" cy="-32" r="8" fill="#E6B98A" />
            <circle cx="30" cy="-32" r="15" fill="#B47B46" stroke="#6B4226" strokeWidth="2.6" />
            <circle cx="30" cy="-32" r="8" fill="#E6B98A" />
            <ellipse cx="0" cy="40" rx="38" ry="30" fill="#B47B46" stroke="#6B4226" strokeWidth="2.6" />
            <ellipse cx="0" cy="-4" rx="40" ry="34" fill="#B47B46" stroke="#6B4226" strokeWidth="2.6" />
            <ellipse cx="0" cy="6" rx="16" ry="12" fill="#F3D2B3" />
            <ellipse cx="0" cy="2" rx="5.5" ry="4" fill="#451A03" />
            <circle cx="-15" cy="-10" r="4" fill="#451A03" />
            <circle cx="15" cy="-10" r="4" fill="#451A03" />
            <ellipse cx="-24" cy="0" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <ellipse cx="24" cy="0" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <path d="M-7 11 Q0 16 7 11" fill="none" stroke="#451A03" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* Shiny Big Red Apple in bear's paw */}
          <g transform="translate(248, 198)">
            <path d="M0 -24 C22 -28 32 -6 26 16 C20 34 6 34 0 28 C-6 34 -20 34 -26 16 C-32 -6 -22 -28 0 -24 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.8" />
            <ellipse cx="-11" cy="-6" rx="5" ry="10" fill="#FCA5A5" opacity="0.75" transform="rotate(-15 -11 -6)" />
            <path d="M0 -24 Q4 -36 10 -38" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="14" cy="-32" rx="11" ry="6" fill="#22C55E" stroke="#15803D" strokeWidth="2" transform="rotate(-20 14 -32)" />
          </g>
        </svg>
      );

    case 'picnic-flower':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sakuraSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FCE7F3" />
              <stop offset="100%" stopColor="#FFF7ED" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#sakuraSky)" />
          <path d="M0 232 Q190 212 400 234 L400 300 L0 300 Z" fill="#A7F3D0" />
          {/* Cherry blossom branch sweeping from top-left */}
          <path d="M-10 48 Q120 42 250 78 Q310 92 364 68" fill="none" stroke="#7C4D3A" strokeWidth="14" strokeLinecap="round" />
          <path d="M130 50 Q168 18 220 20" fill="none" stroke="#7C4D3A" strokeWidth="8" strokeLinecap="round" />
          {/* Full pink sakura blossoms on branch */}
          {[
            [62, 46, 1.15], [126, 48, 1.25], [194, 58, 1.15], [254, 78, 1.2], [318, 74, 1.05], [186, 24, 0.95],
          ].map(([bx, by, sc], idx) => (
            <g key={idx} transform={`translate(${bx}, ${by}) scale(${sc})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-14" rx="9" ry="13" fill="#F9A8D4" stroke="#EC4899" strokeWidth="1.2" transform={`rotate(${a})`} />
              ))}
              <circle cx="0" cy="0" r="6" fill="#FEF08A" />
            </g>
          ))}
          {/* Falling pink sakura petals drifting down */}
          {[
            [74, 134, 20], [148, 158, -28], [224, 138, 35], [298, 162, -15],
            [102, 204, -40], [186, 218, 18], [268, 214, -22], [338, 196, 30], [56, 242, 12], [240, 254, -10],
          ].map(([px, py, rot], idx) => (
            <g key={idx} transform={`translate(${px}, ${py}) rotate(${rot})`}>
              <path d="M0 -9 C7 -5 8 6 0 10 C-8 6 -7 -5 0 -9 Z" fill="#F472B6" opacity="0.85" />
            </g>
          ))}
          <CuteBunny cx={196} cy={226} scale={0.78} />
        </svg>
      );

    // =========================================================================
    // BOOK 3: Kitty's Purple Bow
    // =========================================================================
    case 'bow-hat':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#F3E8FF" />
          <circle cx="80" cy="60" r="34" fill="#E9D5FF" />
          <circle cx="330" cy="70" r="44" fill="#FCE7F3" />
          <rect x="0" y="220" width="400" height="80" fill="#DDD6FE" />
          {/* Spotlight glow on Cool Kitty's hat */}
          <circle cx="200" cy="146" r="98" fill="#FFFFFF" opacity="0.65" />
          <CoolKitty cx={200} cy={160} scale={1.55} withBow={false} />
          {/* Sparkles pointing to the cool jester hat */}
          <path d="M110 72 L114 60 L118 72 L130 76 L118 80 L114 92 L110 80 L98 76 Z" fill="#FACC15" />
          <path d="M294 64 L297 54 L300 64 L310 67 L300 70 L297 80 L294 70 L284 67 Z" fill="#F472B6" />
        </svg>
      );

    case 'bow-ribbon':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#FDF2F8" />
          <rect x="0" y="226" width="400" height="74" fill="#FBCFE8" />
          <CoolKitty cx={140} cy={166} scale={1.15} withBow />
          {/* Giant close-up shiny pink bow with golden star charm */}
          <g transform="translate(278, 152)">
            <circle cx="0" cy="0" r="76" fill="#FFFFFF" opacity="0.85" />
            <path d="M-8 0 C-26 -42 -70 -38 -66 0 C-70 38 -26 42 -8 0 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="3.5" />
            <path d="M8 0 C26 -42 70 -38 66 0 C70 38 26 42 8 0 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="3.5" />
            {/* Ribbon tails */}
            <path d="M-8 10 L-34 58 L-16 50 L-4 62 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
            <path d="M8 10 L34 58 L16 50 L4 62 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="14" fill="#F9A8D4" stroke="#9D174D" strokeWidth="3.5" />
            {/* Golden star pendant */}
            <polygon points="0,18 4,28 15,28 6,35 9,45 0,39 -9,45 -6,35 -15,28 -4,28" fill="#FDE047" stroke="#A16207" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'bow-star':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#EDE9FE" />
          <rect x="0" y="226" width="400" height="74" fill="#C4B5FD" />
          <CoolKitty cx={142} cy={166} scale={1.15} withBow />
          {/* Big glowing golden star wand */}
          <g transform="translate(274, 146)">
            <circle cx="0" cy="-10" r="66" fill="#FEF08A" opacity="0.45" />
            <rect x="-5" y="16" width="10" height="84" rx="5" fill="#F472B6" stroke="#9D174D" strokeWidth="2.4" />
            <polygon
              points="0,-64 15,-24 58,-24 23,2 36,42 0,18 -36,42 -23,2 -58,-24 -15,-24"
              fill="#FDE047"
              stroke="#B45309"
              strokeWidth="3.5"
            />
            <circle cx="-12" cy="-10" r="3.5" fill="#78350F" />
            <circle cx="12" cy="-10" r="3.5" fill="#78350F" />
            <path d="M-7 2 Q0 9 7 2" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'bow-candy':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#FCE7F3" />
          <rect x="0" y="226" width="400" height="74" fill="#E9D5FF" />
          <CoolKitty cx={144} cy={166} scale={1.15} withBow />
          {/* Big Rainbow Swirl Lollipop */}
          <g transform="translate(278, 138)">
            <rect x="-5" y="42" width="10" height="82" rx="5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.4" />
            <circle cx="0" cy="0" r="52" fill="#F472B6" stroke="#9D174D" strokeWidth="3.2" />
            <circle cx="0" cy="0" r="40" fill="#C084FC" />
            <circle cx="0" cy="0" r="29" fill="#67E8F9" />
            <circle cx="0" cy="0" r="18" fill="#FDE047" />
            <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
            <path d="M-26 -24 Q-14 -36 4 -34" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.7" />
          </g>
        </svg>
      );

    case 'bow-moon':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#DDD6FE" />
          {/* Bedroom window looking out at starry night sky + bright crescent moon */}
          <rect x="96" y="24" width="208" height="176" rx="14" fill="#1E1B4B" stroke="#7C3AED" strokeWidth="8" />
          <circle cx="140" cy="64" r="3" fill="#FEF08A" />
          <circle cx="268" cy="54" r="3.5" fill="#FFFFFF" />
          <circle cx="164" cy="144" r="2.5" fill="#F9A8D4" />
          <circle cx="254" cy="146" r="3" fill="#FEF08A" />
          <circle cx="278" cy="102" r="2" fill="#FFFFFF" />
          {/* Glowing Golden Crescent Moon */}
          <g transform="translate(206, 98)">
            <circle cx="0" cy="0" r="42" fill="#FEF08A" opacity="0.2" />
            <path d="M12 -32 A34 34 0 1 0 12 32 A26 26 0 1 1 12 -32 Z" fill="#FDE047" stroke="#EAB308" strokeWidth="2.2" />
          </g>
          {/* Window panes */}
          <line x1="200" y1="24" x2="200" y2="200" stroke="#7C3AED" strokeWidth="5" />
          <line x1="96" y1="112" x2="304" y2="112" stroke="#7C3AED" strokeWidth="5" />
          {/* Cool Kitty looking up at the moon */}
          <CoolKitty cx={116} cy={236} scale={0.92} withBow />
        </svg>
      );

    // =========================================================================
    // BOOK 4: Rainbow Ice Cream Shop
    // =========================================================================
    case 'ice-shop':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#E0F7FA" />
          <rect x="0" y="232" width="400" height="68" fill="#BBF7D0" />
          {/* Cute pastel ice cream booth */}
          <rect x="84" y="96" width="232" height="144" rx="14" fill="#A7F3D0" stroke="#059669" strokeWidth="3.2" />
          <rect x="116" y="114" width="168" height="84" rx="10" fill="#FFFBEB" stroke="#059669" strokeWidth="2.8" />
          {/* Smiling Panda Chef behind the window */}
          <g transform="translate(200, 162)">
            <circle cx="-24" cy="-26" r="12" fill="#1E293B" />
            <circle cx="24" cy="-26" r="12" fill="#1E293B" />
            <ellipse cx="0" cy="0" rx="30" ry="26" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.6" />
            <ellipse cx="-11" cy="-2" rx="7" ry="8.5" fill="#1E293B" transform="rotate(-14 -11 -2)" />
            <ellipse cx="11" cy="-2" rx="7" ry="8.5" fill="#1E293B" transform="rotate(14 11 -2)" />
            <circle cx="-10" cy="-4" r="2.2" fill="#FFFFFF" />
            <circle cx="10" cy="-4" r="2.2" fill="#FFFFFF" />
            <ellipse cx="0" cy="6" rx="4.5" ry="3" fill="#1E293B" />
            <path d="M-6 12 Q0 17 6 12" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          {/* Striped Awning */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={`M${74 + i * 36},64 L${110 + i * 36},64 L${110 + i * 36},102 Q${92 + i * 36},114 ${74 + i * 36},102 Z`}
              fill={i % 2 === 0 ? '#F9A8D4' : '#FFFFFF'}
              stroke="#DB2777"
              strokeWidth="2"
            />
          ))}
          {/* Wooden counter */}
          <rect x="70" y="196" width="260" height="16" rx="6" fill="#D99B66" stroke="#92400E" strokeWidth="2.5" />
          {/* Golden Bell */}
          <path d="M98 184 Q108 168 118 184 L122 194 L94 194 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
        </svg>
      );

    case 'ice-berry':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#FFF1F2" />
          <rect x="0" y="218" width="400" height="82" fill="#FDE68A" />
          {/* Happy Floppy-Eared Puppy */}
          <g transform="translate(138, 174)">
            <ellipse cx="-34" cy="2" rx="14" ry="26" fill="#B47B46" stroke="#78350F" strokeWidth="2.6" transform="rotate(14 -34 2)" />
            <ellipse cx="34" cy="2" rx="14" ry="26" fill="#B47B46" stroke="#78350F" strokeWidth="2.6" transform="rotate(-14 34 2)" />
            <ellipse cx="0" cy="40" rx="34" ry="26" fill="#FDE68A" stroke="#78350F" strokeWidth="2.6" />
            <ellipse cx="0" cy="-4" rx="34" ry="28" fill="#FEF3C7" stroke="#78350F" strokeWidth="2.6" />
            <circle cx="-12" cy="-8" r="4" fill="#451A03" />
            <circle cx="12" cy="-8" r="4" fill="#451A03" />
            <ellipse cx="0" cy="2" rx="6" ry="4.5" fill="#451A03" />
            <path d="M-8 10 Q0 18 8 10" fill="none" stroke="#451A03" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="0" cy="17" rx="5" ry="6" fill="#FB7185" />
          </g>
          {/* Giant Pink Strawberry Ice Cream Scoop Cone */}
          <g transform="translate(274, 168)">
            <polygon points="-32,2 32,2 0,88" fill="#F5B971" stroke="#B45309" strokeWidth="3" />
            <line x1="-22" y1="22" x2="18" y2="42" stroke="#D97706" strokeWidth="2" />
            <line x1="22" y1="22" x2="-18" y2="42" stroke="#D97706" strokeWidth="2" />
            <circle cx="0" cy="-22" r="40" fill="#F472B6" stroke="#BE185D" strokeWidth="3" />
            <circle cx="-26" cy="2" r="14" fill="#F472B6" />
            <circle cx="0" cy="6" r="15" fill="#F472B6" />
            <circle cx="26" cy="2" r="14" fill="#F472B6" />
            {/* Tiny berry bits */}
            <circle cx="-12" cy="-30" r="4" fill="#BE185D" />
            <circle cx="14" cy="-16" r="4" fill="#BE185D" />
            <circle cx="-4" cy="-8" r="3.5" fill="#BE185D" />
          </g>
        </svg>
      );

    case 'ice-mango':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#FFFBEB" />
          <rect x="0" y="218" width="400" height="82" fill="#BBF7D0" />
          <CuteBunny cx={136} cy={174} scale={1.15} />
          {/* Sunny Mango Scoop Cone */}
          <g transform="translate(274, 168)">
            <polygon points="-32,2 32,2 0,88" fill="#F5B971" stroke="#B45309" strokeWidth="3" />
            <circle cx="0" cy="-22" r="40" fill="#FBBF24" stroke="#D97706" strokeWidth="3" />
            <circle cx="-26" cy="2" r="14" fill="#FBBF24" />
            <circle cx="0" cy="6" r="15" fill="#FBBF24" />
            <circle cx="26" cy="2" r="14" fill="#FBBF24" />
            <ellipse cx="-14" cy="-34" rx="10" ry="6" fill="#FEF08A" transform="rotate(-24 -14 -34)" />
            {/* Sunny sparkles */}
            <path d="M46 -56 L50 -68 L54 -56 L66 -52 L54 -48 L50 -36 L46 -48 L34 -52 Z" fill="#F59E0B" />
          </g>
        </svg>
      );

    case 'ice-mint':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#ECFDF5" />
          <rect x="0" y="218" width="400" height="82" fill="#BAE6FD" />
          {/* Cute Cream Kitten */}
          <g transform="translate(138, 174)">
            <polygon points="-28,-18 -24,-50 -4,-28" fill="#FDE68A" stroke="#784421" strokeWidth="2.6" />
            <polygon points="28,-18 24,-50 4,-28" fill="#FDE68A" stroke="#784421" strokeWidth="2.6" />
            <ellipse cx="0" cy="36" rx="30" ry="26" fill="#FEF3C7" stroke="#784421" strokeWidth="2.6" />
            <ellipse cx="0" cy="-4" rx="34" ry="28" fill="#FEF3C7" stroke="#784421" strokeWidth="2.6" />
            <circle cx="-12" cy="-5" r="3.8" fill="#451A03" />
            <circle cx="12" cy="-5" r="3.8" fill="#451A03" />
            <path d="M-5 4 Q0 9 5 4" fill="none" stroke="#451A03" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* Cool Mint-Chip Ice Cream Scoop Cone */}
          <g transform="translate(274, 168)">
            <polygon points="-32,2 32,2 0,88" fill="#F5B971" stroke="#B45309" strokeWidth="3" />
            <circle cx="0" cy="-22" r="40" fill="#6EE7B7" stroke="#059669" strokeWidth="3" />
            <circle cx="-26" cy="2" r="14" fill="#6EE7B7" />
            <circle cx="0" cy="6" r="15" fill="#6EE7B7" />
            <circle cx="26" cy="2" r="14" fill="#6EE7B7" />
            {/* Chocolate chips */}
            <rect x="-16" y="-32" width="7" height="5" rx="2" fill="#451A03" transform="rotate(20 -16 -32)" />
            <rect x="12" y="-26" width="8" height="5" rx="2" fill="#451A03" transform="rotate(-15 12 -26)" />
            <rect x="-4" y="-8" width="7" height="5" rx="2" fill="#451A03" transform="rotate(10 -4 -8)" />
            {/* Fresh mint leaf */}
            <ellipse cx="24" cy="-52" rx="12" ry="6" fill="#10B981" stroke="#047857" strokeWidth="2" transform="rotate(-30 24 -52)" />
          </g>
        </svg>
      );

    case 'ice-cherry':
      return (
        <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="300" fill="#FFF7ED" />
          <rect x="0" y="232" width="400" height="68" fill="#FBCFE8" />
          {/* Triple-scoop Rainbow Cone */}
          <g transform="translate(200, 198)">
            <polygon points="-32,0 32,0 0,84" fill="#F5B971" stroke="#B45309" strokeWidth="3" />
            <circle cx="0" cy="-16" r="32" fill="#6EE7B7" stroke="#059669" strokeWidth="2.6" />
            <circle cx="0" cy="-56" r="30" fill="#FBBF24" stroke="#D97706" strokeWidth="2.6" />
            <circle cx="0" cy="-94" r="28" fill="#F472B6" stroke="#BE185D" strokeWidth="2.6" />
            {/* Glossy Red Cherry RIGHT ON TOP! */}
            <circle cx="0" cy="-130" r="16" fill="#EF4444" stroke="#991B1B" strokeWidth="2.8" />
            <ellipse cx="-5" cy="-135" rx="4" ry="6" fill="#FCA5A5" opacity="0.85" />
            <path d="M2 -145 Q12 -166 28 -164" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
            {/* Sparkles around the cherry */}
            <path d="M-48 -134 L-44 -144 L-40 -134 L-30 -130 L-40 -126 L-44 -116 L-48 -126 L-58 -130 Z" fill="#FACC15" />
            <path d="M48 -122 L51 -130 L54 -122 L62 -119 L54 -116 L51 -108 L48 -116 L40 -119 Z" fill="#FACC15" />
          </g>
        </svg>
      );

    default:
      return null;
  }
}
