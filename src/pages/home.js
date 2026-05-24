import heartUrl from "/skype-heart.png?url";

export function renderHome(root) {
  const main = document.createElement("main");
  main.className = "home-main";
  main.innerHTML = `
    <p>Howdy, I'm Bayla! ^w^</p>
    <p>
      I'm a VRChat content creator and software developer. I make worlds,
      avatars, and tools for VRChat, and I also write code for fun and profit.
    </p>

    <h3>Commissions</h3>
    <p>
      I'm open for avatar and world commissions! If you're interested in
      working with me, please reach out to me on VRChat or email me at
      <a href="mailto:svalbayla@gmail.com">svalbayla@gmail.com</a>.
    </p>

    <h3>Gallery</h3>
    <p>
      Have a peek at some of my favourite snapshots and pretty things over in
      the <a href="#/gallery">gallery</a>.
    </p>

    <h3>Thanks for visiting!</h3>
    <p>
      I hope you enjoy my content and find it useful. If you have any
      questions or feedback, please don't hesitate to reach out to me.
    </p>
    <p><b>And remember:</b> Create more than you consume.</p>
    <p>Peace! ❤️ xoxoxo</p>
  `;
  root.appendChild(main);

  replaceEmojis(main, { "❤️": heartUrl });
}

function replaceEmojis(element, emoticonMap) {
  for (const [emoticon, image] of Object.entries(emoticonMap)) {
    const img = document.createElement("img");
    img.src = image;
    img.alt = emoticon;
    img.style.width = "1em";
    img.style.height = "1em";
    img.style.verticalAlign = "middle";
    img.style.position = "relative";
    img.style.top = "-0.05em";

    element.innerHTML = element.innerHTML.split(emoticon).join(img.outerHTML);
  }
}
