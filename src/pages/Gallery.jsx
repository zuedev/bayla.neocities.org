import { Link } from "react-router-dom";

// Discover gallery images at build time — no manifest file or runtime fetch needed.
const imagePaths = Object.keys(
  import.meta.glob("../../public/gallery/**/*.{png,jpg,jpeg,gif,webp}"),
);

function buildFolders() {
  const map = new Map();
  for (const relPath of imagePaths) {
    // Derive the public-served URL from the glob path.
    // relPath: "../../public/gallery/beauty/photo.png"
    // url:     "/gallery/beauty/photo.png"
    const url = relPath.replace("../../public", "");
    const match = url.match(/^\/gallery\/([^/]+)\/(.+)$/);
    if (!match) continue;
    const [, folderName, fileName] = match;
    if (!map.has(folderName)) {
      map.set(folderName, { id: folderName, files: [] });
    }
    const id = fileName.replace(/\.[^.]+$/, "");
    map.get(folderName).files.push({ id, url });
  }
  return [...map.values()].sort((a, b) => a.id.localeCompare(b.id));
}

const folders = buildFolders();

export default function Gallery() {
  return (
    <div className="gallery-page">
      <Link to="/" className="gallery-back">
        ← back
      </Link>
      {folders.map((folder) => (
        <section key={folder.id}>
          <h2>{folder.id}</h2>
          <div className="gallery-grid">
            {folder.files.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={item.url} alt={item.id} loading="lazy" />
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
