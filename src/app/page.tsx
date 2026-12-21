import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";

const highlights = [
  { number: "01", title: "Journeys", text: "Trips, places, and the stories behind every photograph." },
  { number: "02", title: "Growing up", text: "Childhood, school, college, and all the in-between years." },
  { number: "03", title: "People & moments", text: "Family, friends, celebrations, and everyday memories." },
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">M</span><span>MemoryMiles</span></Link>
        <Link className="nav-login" href="/login"><LockKeyhole size={15}/> Private login <ArrowUpRight size={14}/></Link>
      </header>
      <section className="hero">
        <p className="eyebrow">A personal archive, made to last</p>
        <h1>Some moments are too good to forget.</h1>
        <p className="hero-copy">A quiet place to keep your journeys, childhood photographs, family moments, and favourite videos — all together, and only for you.</p>
        <Link className="hero-link" href="/login">Open your memories <ArrowUpRight size={16}/></Link>
      </section>
      <section className="home-intro">
        <div><p className="eyebrow">KEEP WHAT MATTERS</p><h2>Every chapter of your life, in one place.</h2></div>
        <p>Organise memories into collections and albums. Add photos and videos, revisit old days, and keep the originals in private storage.</p>
      </section>
      <section className="home-grid">
        {highlights.map((item)=><article className="home-card" key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}
      </section>
      <footer className="footer"><span>MemoryMiles</span><span>Private by design. Personal by nature.</span></footer>
    </main>
  );
}
