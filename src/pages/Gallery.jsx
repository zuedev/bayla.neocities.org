import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// Discover gallery images at build time — no manifest file or runtime fetch needed.
const imagePaths = Object.keys(
  import.meta.glob("../../public/gallery/**/*.{png,jpg,jpeg,gif,webp}"),
);

// Turn a file/folder id like "trash-goblin" into a readable "Trash Goblin".
function humanize(id) {
  return id
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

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
      map.set(folderName, {
        id: folderName,
        title: humanize(folderName),
        files: [],
      });
    }
    const id = fileName.replace(/\.[^.]+$/, "");
    map.get(folderName).files.push({ id, title: humanize(id), url });
  }

  const result = [...map.values()].sort((a, b) => a.id.localeCompare(b.id));
  for (const folder of result) {
    folder.files.sort((a, b) => a.id.localeCompare(b.id));
  }
  return result;
}

const folders = buildFolders();

// Flat, ordered list used for lightbox navigation across every folder.
const allImages = [];
for (const folder of folders) {
  for (const file of folder.files) {
    file.index = allImages.length;
    file.folder = folder.title;
    allImages.push(file);
  }
}

export default function Gallery() {
  const [activeIndex, setActiveIndex] = useState(-1);
  const isOpen = activeIndex >= 0;
  const active = isOpen ? allImages[activeIndex] : null;

  const closeRef = useRef(null);
  const restoreFocusRef = useRef(null);

  const open = useCallback((index) => {
    restoreFocusRef.current = document.activeElement;
    setActiveIndex(index);
  }, []);
  const close = useCallback(() => setActiveIndex(-1), []);
  const next = useCallback(
    () => setActiveIndex((i) => (i + 1) % allImages.length),
    [],
  );
  const prev = useCallback(
    () => setActiveIndex((i) => (i - 1 + allImages.length) % allImages.length),
    [],
  );

  // Keyboard controls + scroll lock while the lightbox is open.
  useEffect(() => {
    if (!isOpen) return undefined;
    function onKey(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, close, next, prev]);

  // Move focus into the dialog on open, and restore it on close.
  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current.focus?.();
      restoreFocusRef.current = null;
    }
  }, [isOpen]);

  // Preload the neighbouring images so prev/next feels instant.
  useEffect(() => {
    if (!isOpen) return;
    for (const offset of [1, -1]) {
      const neighbour =
        allImages[(activeIndex + offset + allImages.length) % allImages.length];
      if (neighbour) {
        const img = new Image();
        img.src = neighbour.url;
      }
    }
  }, [isOpen, activeIndex]);

  return (
    <div className="gallery-page">
      <header className="gallery-header">
        <Link to="/" className="gallery-back">
          ← back
        </Link>
        <nav className="gallery-nav" aria-label="Gallery sections">
          {folders.map((folder) => (
            <a key={folder.id} href={`#${folder.id}`}>
              {folder.title}
              <span className="gallery-count">{folder.files.length}</span>
            </a>
          ))}
        </nav>
      </header>

      {folders.map((folder) => (
        <section key={folder.id} id={folder.id} className="gallery-section">
          <h2>
            {folder.title}
            <span className="gallery-count">{folder.files.length}</span>
          </h2>
          <div className="gallery-grid">
            {folder.files.map((item) => (
              <button
                key={item.url}
                type="button"
                className="gallery-thumb"
                onClick={() => open(item.index)}
                aria-label={`View ${item.title}`}
              >
                <img
                  src={item.url}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                />
                <span className="gallery-caption">{item.title}</span>
              </button>
            ))}
          </div>
        </section>
      ))}

      {active && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={close}
        >
          <button
            ref={closeRef}
            type="button"
            className="lightbox-close"
            onClick={close}
            aria-label="Close (Esc)"
          >
            ×
          </button>

          {allImages.length > 1 && (
            <button
              type="button"
              className="lightbox-nav lightbox-prev"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous (←)"
            >
              ‹
            </button>
          )}

          <figure
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={active.url} alt={active.title} />
            <figcaption className="lightbox-caption">
              <span className="lightbox-title">{active.title}</span>
              <span className="lightbox-meta">
                {active.folder} · {activeIndex + 1} / {allImages.length}
                <a
                  className="lightbox-open"
                  href={active.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  open original ↗
                </a>
              </span>
            </figcaption>
          </figure>

          {allImages.length > 1 && (
            <button
              type="button"
              className="lightbox-nav lightbox-next"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next (→)"
            >
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}
