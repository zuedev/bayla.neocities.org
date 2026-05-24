export async function renderGallery(root) {
  document.body.classList.add("gallery-page");

  const back = document.createElement("a");
  back.href = "#/";
  back.textContent = "← back";
  back.className = "gallery-back";
  root.appendChild(back);

  const container = document.createElement("div");
  root.appendChild(container);

  const manifest = await fetch("/gallery/manifest.json").then((r) => r.json());

  const render = (node, basePath, parent) => {
    for (const child of node.children ?? []) {
      if (child.type !== "folder") continue;

      const heading = document.createElement("h2");
      heading.textContent = child.id;
      parent.appendChild(heading);

      const grid = document.createElement("div");
      grid.className = "gallery-grid";
      parent.appendChild(grid);

      for (const item of child.children ?? []) {
        if (item.type !== "file") continue;
        const url = `${basePath}${child.id}/${item.src}`;
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const img = document.createElement("img");
        img.src = url;
        img.alt = item.id;
        img.loading = "lazy";
        link.appendChild(img);
        grid.appendChild(link);
      }

      render(child, `${basePath}${child.id}/`, parent);
    }
  };

  render(manifest, "/gallery/", container);
}
