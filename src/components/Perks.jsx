const PERKS = [
  ['⛟', 'Free shipping', 'On standard orders over $100'],
  ['⛨', 'Ethical by design', 'Gear for systems you own'],
  ['↺', '30-day returns', 'Unopened items, no questions'],
  ['✦', 'Student pricing', 'Use code STUDENT15'],
];

export default function Perks() {
  return (
    <section className="perks">
      <div className="container perks-inner">
        {PERKS.map(([icon, title, text]) => (
          <div className="perk" key={title}>
            <span className="perk-icon">{icon}</span>
            <div>
              <strong>{title}</strong>
              <small>{text}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
