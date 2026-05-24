import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function collectFolders(node, basePath, out = []) {
  for (const child of node.children ?? []) {
    if (child.type !== "folder") continue;
    const folderPath = `${basePath}${child.id}/`;
    const files = (child.children ?? []).filter((c) => c.type === "file");
    if (files.length > 0) {
      out.push({ id: child.id, path: folderPath, files });
    }
    collectFolders(child, folderPath, out);
  }
  return out;
}

export default function Gallery() {
  const [folders, setFolders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.body.classList.add("gallery-page");
    return () => document.body.classList.remove("gallery-page");
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(import.meta.env.BASE_URL + "gallery/manifest.json")
      .then((r) => r.json())
      .then((manifest) => {
        if (cancelled) return;
        setFolders(collectFolders(manifest, "/gallery/"));
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Link to="/" className="gallery-back">
        ← back
      </Link>
      {error && (
        <p style={{ padding: "1rem" }}>Failed to load gallery: {error}</p>
      )}
      {folders?.map((folder) => (
        <section key={folder.path}>
          <h2>{folder.id}</h2>
          <div className="gallery-grid">
            {folder.files.map((item) => {
              const url = `${folder.path}${item.src}`;
              return (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={url} alt={item.id} loading="lazy" />
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
