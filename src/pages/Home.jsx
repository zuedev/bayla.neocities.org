import { Link } from "react-router-dom";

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

export default function Home() {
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

      <h3>Write On My Avatar</h3>
      <p>
        If you'd like to draw on my avatar, please send me a 1:1 aspect ratio
        drawing at{" "}
        <a href="mailto:svalbayla+avidraw@gmail.com">
          svalbayla+avidraw@gmail.com
        </a>
        . I’ll place it on my novabeast avatar’s body, and you can optionally
        tell me where you'd like it to go.
      </p>

      <h3>Gallery</h3>
      <p>
        Have a peek at some of my favourite snapshots and pretty things over in
        the <Link to="/gallery">gallery</Link>.
      </p>

      <h3>Source</h3>
      <p>
        This site is open source! Browse the code over in the{" "}
        <Link to="/source">source browser</Link>.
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
