// Анимированная сцена в зале: присед со штангой, спортсмен пьёт шейк, подъём гантелей на бицепс.
// Анимация — SMIL внутри SVG, поэтому работает без JavaScript и не нагружает React.
const EASE = '.45 0 .2 1';
const splines = (n) => Array(n).fill(EASE).join(';');

function Limb({ d, w = 26, anim }) {
  return (
    <path className="limb" d={d} strokeWidth={w}>
      {anim && <animate attributeName="d" dur={anim.dur} repeatCount="indefinite" values={anim.values} keyTimes={anim.keyTimes} calcMode="spline" keySplines={splines(anim.keyTimes.split(';').length - 1)} begin={anim.begin || '0s'} />}
    </path>
  );
}

function Spin({ type = 'rotate', values, keyTimes, dur, begin = '0s' }) {
  return <animateTransform attributeName="transform" type={type} values={values} keyTimes={keyTimes} dur={dur} begin={begin} repeatCount="indefinite" calcMode="spline" keySplines={splines(keyTimes.split(';').length - 1)} />;
}

const Head = () => <><circle className="limb-fill" cx="0" cy="200" r="23" /><path className="limb" d="M0 226V240" strokeWidth="14" /></>;
const Torso = () => <><path className="limb" d="M0 250V338" strokeWidth="46" /><path className="limb" d="M-50 252H50" strokeWidth="24" /></>;

function Dumbbell({ x, y }) {
  return <g className="iron"><rect x={x - 24} y={y - 4} width="48" height="8" rx="3" /><rect x={x - 28} y={y - 15} width="11" height="30" rx="3" /><rect x={x + 17} y={y - 15} width="11" height="30" rx="3" /></g>;
}

function Squatter() {
  const body = { dur: '4.4s', keyTimes: '0;.45;.55;1', values: 'translate(0 0);translate(0 54);translate(0 54);translate(0 0)' };
  const legL = { dur: '4.4s', keyTimes: '0;.45;.55;1', values: 'M-16 340 Q-24 410 -42 470;M-16 394 Q-86 424 -42 470;M-16 394 Q-86 424 -42 470;M-16 340 Q-24 410 -42 470' };
  const legR = { dur: '4.4s', keyTimes: '0;.45;.55;1', values: 'M16 340 Q24 410 42 470;M16 394 Q86 424 42 470;M16 394 Q86 424 42 470;M16 340 Q24 410 42 470' };
  return (
    <g transform="translate(230 0)">
      <Limb d="M-16 340 Q-24 410 -42 470" w="30" anim={legL} />
      <Limb d="M16 340 Q24 410 42 470" w="30" anim={legR} />
      <g>
        <animateTransform attributeName="transform" type="translate" dur={body.dur} values={body.values} keyTimes={body.keyTimes} repeatCount="indefinite" calcMode="spline" keySplines={splines(3)} />
        <Torso /><Head />
        <Limb d="M-50 258L-112 236" w="20" /><Limb d="M50 258L112 236" w="20" />
        <g className="iron">
          <rect x="-200" y="232" width="400" height="8" rx="3" />
          {[-176, -158, 158, 176].map((x) => <rect key={x} x={x - 7} y={x > 0 ? 196 : 196} width="14" height="80" rx="4" />)}
        </g>
      </g>
    </g>
  );
}

function Drinker() {
  const dur = '5.2s';
  const kt = '0;.18;.38;.66;.86;1';
  return (
    <g transform="translate(600 0)">
      <Limb d="M-14 340L-20 470" w="30" /><Limb d="M14 340L20 470" w="30" />
      <Torso /><Head />
      <Limb d="M-50 258L-64 325L-58 388" w="20" />
      <g>
        <Spin values="0 50 258;0 50 258;59 50 258;59 50 258;0 50 258;0 50 258" keyTimes={kt} dur={dur} />
        <Limb d="M50 258L50 330" w="20" />
        <g>
          <Spin values="0 50 330;0 50 330;150 50 330;150 50 330;0 50 330;0 50 330" keyTimes={kt} dur={dur} />
          <Limb d="M50 330L50 398" w="20" />
          <g className="shaker"><rect x="36" y="372" width="28" height="56" rx="6" /><rect x="34" y="364" width="32" height="12" rx="4" className="cap" /></g>
        </g>
      </g>
    </g>
  );
}

function Curler() {
  const dur = '3.6s';
  const kt = '0;.4;.5;.9;1';
  return (
    <g transform="translate(970 0)">
      <Limb d="M-14 340L-20 470" w="30" /><Limb d="M14 340L20 470" w="30" />
      <Torso /><Head />
      <Limb d="M-50 258L-58 330" w="20" /><Limb d="M50 258L58 330" w="20" />
      <g>
        <Spin values="0 58 330;-150 58 330;-150 58 330;0 58 330;0 58 330" keyTimes={kt} dur={dur} />
        <Limb d="M58 330L58 398" w="20" /><Dumbbell x={58} y={402} />
      </g>
      <g>
        <Spin values="0 -58 330;0 -58 330;150 -58 330;150 -58 330;0 -58 330" keyTimes="0;.1;.5;.9;1" dur={dur} begin="1.8s" />
        <Limb d="M-58 330L-58 398" w="20" /><Dumbbell x={-58} y={402} />
      </g>
    </g>
  );
}

export default function Athletes({ className = '' }) {
  return (
    <svg className={`athletes ${className}`} viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="floor" x1="0" x2="1"><stop offset="0" stopColor="#c8ff00" stopOpacity="0" /><stop offset=".5" stopColor="#c8ff00" stopOpacity=".9" /><stop offset="1" stopColor="#c8ff00" stopOpacity="0" /></linearGradient>
      </defs>
      <rect x="0" y="472" width="1200" height="3" fill="url(#floor)" />
      <Squatter /><Drinker /><Curler />
    </svg>
  );
}
