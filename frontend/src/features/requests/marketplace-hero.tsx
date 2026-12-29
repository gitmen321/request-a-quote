import { Plus, Check, Sparkles, MapPin } from "lucide-react";
export function MarketplaceHero({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="hero-kicker">
          <span className="mini-line" /> THE UAE’S EVERYDAY PROJECT MARKETPLACE
        </div>
        <h1>
          Big plans.
          <br />
          <span>The right people.</span>
        </h1>
        <p>
          From a small fix to a fresh start. Share what you need,
          <br className="desktop-break" /> or find a project where you can make
          a difference.
        </p>
        <button className="button" onClick={onCreate}>
          <Plus size={19} />
          Create request
        </button>
        <div className="hero-footnote">
          <Check size={15} />
          Free to post <span>·</span>
          <Check size={15} />
          Built around your budget
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-grid" />
        <div className="art-arch" />
        <div className="art-orbit" />
        <div className="art-sun">
          <Sparkles size={27} />
        </div>
        <div className="art-note">
          <span className="note-icon">
            <Check size={21} />
          </span>
          <div>
            A good idea.
            <br />
            <strong>A great beginning.</strong>
          </div>
        </div>
        <div className="art-label">
          <MapPin size={15} />
          Across the Emirates
        </div>
      </div>
    </section>
  );
}
