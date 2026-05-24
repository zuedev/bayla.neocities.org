import { useEffect } from "react";
import { Link } from "react-router-dom";
import heartUrl from "/skype-heart.png?url";

function Heart() {
  return (
    <img
      src={heartUrl}
      alt="❤️"
      style={{
        width: "1em",
        height: "1em",
        verticalAlign: "middle",
        position: "relative",
        top: "-0.05em",
      }}
    />
  );
}

export default function Home() {
  useEffect(() => {
    document.body.classList.remove("gallery-page");
  }, []);

  return (
    <main className="home-main">
      <p>Howdy, I'm Bayla! ^w^</p>
      <p>
        I'm a VRChat content creator and software developer. I make worlds,
        avatars, and tools for VRChat, and I also write code for fun and profit.
      </p>

      <h3>Commissions</h3>
      <p>
        I'm open for avatar and world commissions! If you're interested in
        working with me, please reach out to me on VRChat or email me at{" "}
        <a href="mailto:svalbayla@gmail.com">svalbayla@gmail.com</a>.
      </p>

      <h3>Gallery</h3>
      <p>
        Have a peek at some of my favourite snapshots and pretty things over in
        the <Link to="/gallery">gallery</Link>.
      </p>

      <h3>Thanks for visiting!</h3>
      <p>
        I hope you enjoy my content and find it useful. If you have any
        questions or feedback, please don't hesitate to reach out to me.
      </p>
      <p>
        <b>And remember:</b> Create more than you consume.
      </p>
      <p>
        Peace! <Heart /> xoxoxo
      </p>
    </main>
  );
}
