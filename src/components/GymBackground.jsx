import Athletes from './Athletes.jsx';

const embers = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 47) % 100}%`,
  size: 2 + (index % 4),
  delay: `${-(index * 1.3) % 14}s`,
  duration: `${9 + (index % 7) * 2}s`,
  drift: `${((index % 5) - 2) * 24}px`,
}));

// Фон всего сайта: плывущие огни, сетка, угольки и едва заметные силуэты спортсменов.
export default function GymBackground() {
  return (
    <div className="gym-bg" aria-hidden="true">
      <div className="gym-glow glow-a" /><div className="gym-glow glow-b" /><div className="gym-glow glow-c" />
      <div className="gym-grid" />
      <Athletes className="bg-athletes" />
      {embers.map((ember, index) => <span className="ember" key={index} style={{ left: ember.left, width: ember.size, height: ember.size, animationDelay: ember.delay, animationDuration: ember.duration, '--drift': ember.drift }} />)}
      <div className="gym-vignette" />
    </div>
  );
}
