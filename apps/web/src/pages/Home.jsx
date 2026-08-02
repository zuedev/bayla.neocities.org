import { Link } from "react-router-dom";
import "./Home.css";

const heartStyle = {
  width: "1em",
  height: "1em",
  verticalAlign: "middle",
  position: "relative",
  top: "-0.05em",
};

function Heart() {
  return <img src="/skype-heart.png" alt="❤️" style={heartStyle} />;
}

// Page sections, rendered in order after the intro.
const sections = [
  {
    title: "Commissions",
    content: (
      <p>
        I make avatars, worlds, tools, and shaders for VRChat. Currently on
        waitlist - sign up and you'll be next when I open back up.
      </p>
    ),
    cta: { to: "/commissions", label: "View commissions info \u2192" },
  },
  {
    title: "Write On My Avatar",
    content: (
      <p>
        If you'd like to draw on my avatar, please send me a 1:1 aspect ratio
        drawing at{" "}
        <a href="mailto:svalbayla+avidraw@gmail.com">
          svalbayla+avidraw@gmail.com
        </a>
        . I’ll place it on my novabeast avatar’s body, and you can optionally
        tell me where you'd like it to go.
      </p>
    ),
  },
  {
    title: "Blog",
    content: (
      <p>
        I write up devlogs, VRChat notes, and whatever else I'm poking at over
        on the <Link to="/blog">blog</Link>. There's an{" "}
        <a href="/blog.rss">RSS feed</a> if you'd like to follow along.
      </p>
    ),
    cta: { to: "/blog", label: "Read the blog \u2192" },
  },
  {
    title: "Gallery",
    content: (
      <p>
        Have a peek at some of my favourite snapshots and pretty things over in
        the <Link to="/gallery">gallery</Link>.
      </p>
    ),
    cta: { to: "/gallery", label: "Open the gallery \u2192" },
  },
  {
    title: "Source",
    content: (
      <p>
        This site is open source! Browse the code over in the{" "}
        <Link to="/source">source browser</Link>.
      </p>
    ),
    cta: { to: "/source", label: "Browse the code \u2192" },
  },
  {
    title: "Thanks for visiting!",
    content: (
      <>
        <p>
          I hope you enjoy my content and find it useful. If you have any
          questions or feedback, please don't hesitate to reach out to me.
        </p>
        <p>
          <b>And remember:</b> Create more than you consume.
        </p>
        <p className="home-signoff">
          Peace! <Heart /> xoxoxo
        </p>
      </>
    ),
  },
];

export default function Home() {
  return (
    <main className="home-main">
      <header className="home-hero">
        <h1>Howdy, I'm Bayla! ^w^</h1>
        <p>
          I'm a VRChat content creator and software developer. I make worlds,
          avatars, and tools for VRChat, and I also write code for fun and
          profit.
        </p>
      </header>

      {sections.map(({ title, content, cta }) => (
        <section className="home-section" key={title}>
          <h3>{title}</h3>
          {content}
          {cta && (
            <Link className="home-cta" to={cta.to}>
              {cta.label}
            </Link>
          )}
        </section>
      ))}
    </main>
  );
}
