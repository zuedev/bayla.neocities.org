import { Link } from "react-router-dom";

// ─── Change this one value to update the status badge everywhere. ────────────
const STATUS = "waitlist"; // "open" | "waitlist" | "closed"
// ────────────────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  open: {
    label: "Open - taking new commissions now",
    modifier: "commissions-status--open",
  },
  waitlist: {
    label: "Waitlist - not currently taking new work, but sign up to be next",
    modifier: "commissions-status--waitlist",
  },
  closed: {
    label: "Closed - not taking commissions at this time",
    modifier: "commissions-status--closed",
  },
};

const services = [
  {
    title: "Avatars",
    description:
      "Custom avatar creation and modifications - rigging, blendshapes, toggles, outfit swaps, and full builds from a base mesh.",
  },
  {
    title: "Worlds",
    description:
      "VRChat world builds - from cosy hangout spaces to large interactive environments. Includes lighting, optimization, and UdonSharp scripting.",
  },
  {
    title: "Tools & Shaders",
    description:
      "Custom Unity tools, editor scripts, and shaders to solve specific problems or add unique visuals to your project.",
  },
];

export default function Commissions() {
  return (
    <main className="commissions-main">
      <header className="commissions-hero">
        <h1>Commissions</h1>
        <span
          className={`commissions-status ${STATUS_CONFIG[STATUS].modifier}`}
        >
          {STATUS_CONFIG[STATUS].label}
        </span>
      </header>

      <section className="commissions-section">
        <h2>What I make</h2>
        <ul className="commissions-services">
          {services.map(({ title, description }) => (
            <li key={title} className="commissions-service">
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="commissions-section">
        <h2>Pricing</h2>
        <p>
          Every project is different, so I quote on a per-project basis after a
          short chat about what you need. Reach out and tell me what you have in
          mind and I'll get back to you with a quote.
        </p>
      </section>

      <section className="commissions-section">
        <h2>What I won't do</h2>
        <ul className="commissions-wont">
          <li>
            Anything that would violate{" "}
            <a
              href="https://hello.vrchat.com/community-guidelines"
              target="_blank"
              rel="noopener noreferrer"
            >
              VRChat's community guidelines
            </a>{" "}
            or Terms of Service if used or uploaded.
          </li>
        </ul>
      </section>

      <section className="commissions-section">
        <h2>Get in touch</h2>
        <p>
          Find me in VRChat (<b>Bayla</b>) or email me at{" "}
          <a href="mailto:svalbayla@gmail.com">svalbayla@gmail.com</a>. Tell me
          what you're looking for and we can go from there!
        </p>
        <a className="commissions-cta" href="mailto:svalbayla@gmail.com">
          Email me ↗
        </a>
      </section>

      <p className="commissions-back">
        <Link to="/">← back to home</Link>
      </p>
    </main>
  );
}
