export default function Brand() {
  const w = (name, ar, cls) => <div className={'word ' + cls} role="img" aria-label={cls === 'gold' ? 'ФУГА' : '2026'} style={{ '--ar': {ar}, '--img': `url(/assets/${name}.webp)`, backgroundImage: `url(/assets/${name}.webp)` }} />;
  return <div className="brand">{w('fuga', 2.087, 'gold')}{w('y2026', 2.384, 'ice')}</div>;
}
