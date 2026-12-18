// Векторная «банка» для товаров без фото (или если фото не загрузилось).
let counter = 0;

export default function TubArt({ shape = 'tub', color = '#ff3b1f', label = 'MUTANT', sub = '' }) {
  const id = `g${(counter += 1)}`;
  const text = String(label).toUpperCase().slice(0, 14);
  const size = text.length > 9 ? 17 : 22;
  const body = {
    tub: <>
      <rect x="46" y="28" width="108" height="26" rx="7" fill="#15171c" /><rect x="46" y="28" width="108" height="6" rx="3" fill="#fff" opacity=".12" />
      <rect x="36" y="50" width="128" height="172" rx="14" fill={`url(#${id})`} />
    </>,
    bottle: <>
      <rect x="72" y="22" width="56" height="26" rx="6" fill="#15171c" /><rect x="80" y="46" width="40" height="14" fill={color} opacity=".8" />
      <rect x="50" y="58" width="100" height="164" rx="22" fill={`url(#${id})`} />
    </>,
    bag: <>
      <path d="M52 30h96l12 20-6 172H46L40 50z" fill={`url(#${id})`} /><path d="M52 30h96l12 20H40z" fill="#15171c" opacity=".55" />
    </>,
    box: <>
      <rect x="22" y="62" width="156" height="150" rx="10" fill={`url(#${id})`} /><path d="M22 62l22-24h112l22 24z" fill="#15171c" opacity=".6" />
    </>,
  }[shape] || null;
  return (
    <svg className="tub-art" viewBox="0 0 200 244" role="img" aria-label={text}>
      <defs>
        <linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor={color} /><stop offset=".55" stopColor={color} stopOpacity=".85" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></linearGradient>
      </defs>
      <ellipse cx="100" cy="228" rx="70" ry="9" fill="#000" opacity=".45" />
      {body}
      <rect x="36" y="104" width="128" height="86" fill="#0b0c0f" opacity=".82" />
      <path d="M36 104h128" stroke="#c8ff00" strokeWidth="2.5" /><path d="M36 190h128" stroke="#c8ff00" strokeWidth="2.5" />
      <text x="100" y="128" textAnchor="middle" fontFamily="Bebas Neue, Impact, sans-serif" fontSize="19" letterSpacing="4" fill="#fff">MUTANT</text>
      <text x="100" y="158" textAnchor="middle" fontFamily="Bebas Neue, Impact, sans-serif" fontSize={size} letterSpacing="1.5" fill="#c8ff00">{text}</text>
      {sub && <text x="100" y="178" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontSize="11" letterSpacing="2" fill="#cfd3da">{sub}</text>}
      <rect x="42" y="56" width="10" height="160" rx="5" fill="#fff" opacity=".13" />
    </svg>
  );
}
