const plannedCollections = [
  { number: "01", title: "Travel memories", description: "Trips, places, routes, and the moments worth keeping." },
  { number: "02", title: "Childhood", description: "Old photographs and memories from growing up." },
  { number: "03", title: "Family & special moments", description: "People, celebrations, and days you want to remember." },
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="MemoryMiles home">
          <span className="brand-mark">M</span>
          <span>MemoryMiles</span>
        </a>
        <span className="private-note">A private memories archive</span>
      </header>
      <section className="hero">
        <p className="eyebrow">A place for the moments that matter</p>
        <h1>Every memory deserves a place.</h1>
        <p className="hero-copy">
          Keep your journeys, childhood photographs, family moments, and favourite videos together in one private space.
        </p>
      </section>
      <section className="foundation" aria-labelledby="collections-heading">
        <div>
          <h2 id="collections-heading">Your collections</h2>
          <p>Your sections and albums will appear here once the dashboard is connected.</p>
        </div>
        <span className="status-pill">Foundation setup</span>
      </section>
      <section className="section-grid" aria-label="Example memory collections">
        {plannedCollections.map((collection) => (
          <article className="section-card" key={collection.number}>
            <span className="section-number">{collection.number}</span>
            <h3>{collection.title}</h3>
            <p>{collection.description}</p>
          </article>
        ))}
      </section>
      <footer className="footer">MemoryMiles · Your memories stay yours.</footer>
    </main>
  );
}
