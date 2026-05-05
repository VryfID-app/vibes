export default function NYCBackground() {
  const buildings = [
    // [x, yTop, width, windowColor]  — buildings fill to bottom (y=800)
    { x:0,    y:710, w:90,  c:'#0E0C22' },
    { x:75,   y:670, w:55,  c:'#120F28' },
    { x:120,  y:640, w:70,  c:'#0E0C22' },
    { x:180,  y:690, w:40,  c:'#130F27' },
    { x:210,  y:600, w:60,  c:'#0F0D24' },
    { x:260,  y:560, w:80,  c:'#120F28' },
    { x:330,  y:530, w:50,  c:'#0E0C22' },
    { x:370,  y:500, w:90,  c:'#130F27' },
    { x:450,  y:540, w:45,  c:'#0F0D24' },
    { x:485,  y:470, w:55,  c:'#120F28' },
    { x:530,  y:520, w:75,  c:'#0E0C22' },
    { x:595,  y:590, w:50,  c:'#130F27' },
    { x:635,  y:480, w:40,  c:'#0F0D24' },
    // Empire State Building cluster
    { x:680,  y:430, w:70,  c:'#0E0C22' },
    { x:692,  y:340, w:46,  c:'#120F28' },
    { x:703,  y:260, w:24,  c:'#0E0C22' },
    { x:711,  y:190, w:8,   c:'#0F0D24' },
    // Chrysler-ish
    { x:755,  y:370, w:50,  c:'#130F27' },
    { x:762,  y:320, w:36,  c:'#120F28' },
    { x:768,  y:285, w:24,  c:'#0E0C22' },
    // More midtown
    { x:800,  y:460, w:65,  c:'#0F0D24' },
    { x:855,  y:500, w:55,  c:'#120F28' },
    { x:900,  y:430, w:80,  c:'#0E0C22' },
    { x:970,  y:490, w:60,  c:'#130F27' },
    // One WTC style
    { x:1025, y:300, w:50,  c:'#0F0D24' },
    { x:1032, y:250, w:36,  c:'#0E0C22' },
    { x:1038, y:200, w:24,  c:'#120F28' },
    { x:1044, y:160, w:12,  c:'#0F0D24' },
    { x:1070, y:430, w:75,  c:'#130F27' },
    { x:1135, y:480, w:55,  c:'#0E0C22' },
    { x:1180, y:510, w:80,  c:'#120F28' },
    { x:1250, y:560, w:65,  c:'#0F0D24' },
    { x:1305, y:600, w:55,  c:'#130F27' },
    { x:1350, y:640, w:55,  c:'#0E0C22' },
    { x:1395, y:680, w:50,  c:'#120F28' },
  ];

  // Generate windows for each building
  const windows = [];
  let wId = 0;
  buildings.forEach((b) => {
    const bHeight = 800 - b.y;
    const cols = Math.floor((b.w - 6) / 10);
    const rows = Math.floor((bHeight - 8) / 12);
    for (let r = 0; r < Math.min(rows, 40); r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < 0.35) continue; // not every window is lit
        const wx = b.x + 5 + c * 10 + Math.random() * 2;
        const wy = b.y + 6 + r * 12 + Math.random() * 2;
        const warm = Math.random() > 0.3;
        windows.push({
          id: wId++,
          x: wx, y: wy,
          color: warm ? '#FFD27F' : '#C8E0FF',
          delay: (Math.random() * 8).toFixed(2),
          dur: (4 + Math.random() * 8).toFixed(2),
          always: Math.random() > 0.4,
        });
      }
    }
  });

  // Stars
  const stars = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    cx: Math.random() * 1440,
    cy: Math.random() * 420,
    r: Math.random() * 1.2 + 0.3,
    o: Math.random() * 0.6 + 0.2,
    delay: (Math.random() * 5).toFixed(2),
  }));

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 0,
      pointerEvents: 'none', overflow: 'hidden',
    }}>
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#04030C" />
            <stop offset="55%"  stopColor="#09061C" />
            <stop offset="100%" stopColor="#140A2E" />
          </linearGradient>
          <linearGradient id="horizonGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#FF6B5B" stopOpacity="0" />
            <stop offset="50%"  stopColor="#FF8C42" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="leftGlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#7C3AED" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
          </linearGradient>
          <filter id="blur2">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <style>{`
            @keyframes wBlink {
              0%,100% { opacity:1 }
              45%      { opacity:0.08 }
            }
            @keyframes starTwinkle {
              0%,100% { opacity: var(--so,0.4) }
              50%      { opacity: calc(var(--so,0.4) * 0.25) }
            }
            .w-anim { animation: wBlink var(--wd,6s) var(--wdl,0s) ease-in-out infinite; }
            .w-on   { opacity: 1; }
            .star   { animation: starTwinkle var(--sd,4s) var(--sdl,0s) ease-in-out infinite; }
          `}</style>
        </defs>

        {/* Sky */}
        <rect width="1440" height="800" fill="url(#skyGrad)" />

        {/* Ambient glows */}
        <rect width="400" height="800" fill="url(#leftGlow)" />
        <ellipse cx="720" cy="800" rx="700" ry="200" fill="#FF6B5B" fillOpacity="0.06" filter="url(#blur2)" />
        <rect x="0" y="550" width="1440" height="250" fill="url(#horizonGlow)" />

        {/* Moon */}
        <circle cx="220" cy="90" r="28" fill="#FFF8E7" fillOpacity="0.92" />
        <circle cx="232" cy="82" r="22" fill="#09061C" />

        {/* Stars */}
        {stars.map(s => (
          <circle
            key={s.id}
            cx={s.cx} cy={s.cy} r={s.r}
            fill="white"
            className="star"
            style={{ '--so': s.o, '--sd': `${3 + Math.random() * 4}s`, '--sdl': `${s.delay}s` }}
          />
        ))}

        {/* Buildings */}
        {buildings.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={800 - b.y} fill={b.c} />
        ))}

        {/* Windows */}
        {windows.map(w => (
          <rect
            key={w.id}
            x={w.x} y={w.y}
            width="5" height="5"
            rx="0.5"
            fill={w.color}
            className={w.always ? 'w-on' : 'w-anim'}
            style={w.always ? {} : { '--wd': `${w.dur}s`, '--wdl': `${w.delay}s` }}
          />
        ))}

        {/* Street-level warm glow */}
        <rect x="0" y="760" width="1440" height="40" fill="#FF8C42" fillOpacity="0.08" />
      </svg>
    </div>
  );
}
