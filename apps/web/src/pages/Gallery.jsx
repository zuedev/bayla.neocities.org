import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Gallery.css";
// World names extracted from each photo's VRCX metadata at build time.
import worldsByUrl from "virtual:gallery-worlds";
// Thumbnail URLs generated at build time (400px WebP) for the grid.
import thumbsByUrl from "virtual:gallery-thumbs";

// Discover gallery images at build time - no manifest file or runtime fetch needed.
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
    const worldInfo = worldsByUrl[url] ?? null;
    map.get(folderName).files.push({
      id,
      title: humanize(id),
      url,
      thumbUrl: thumbsByUrl[url] ?? url,
      world: worldInfo?.name ?? null,
      worldId: worldInfo?.id ?? null,
    });
  }

  const result = [...map.values()].sort((a, b) => a.id.localeCompare(b.id));
  for (const folder of result) {
    folder.files.sort((a, b) => a.id.localeCompare(b.id));
  }
  return result;
}

const folders = buildFolders();

// Total image count, used for the "All" filter badge.
const totalImageCount = folders.reduce((sum, f) => sum + f.files.length, 0);

export default function Gallery() {
  const [filter, setFilter] = useState("all");
  const [activeIndex, setActiveIndex] = useState(-1);

  // Folders shown for the active filter ("all" shows everything).
  const visibleFolders = useMemo(
    () => (filter === "all" ? folders : folders.filter((f) => f.id === filter)),
    [filter],
  );

  // Flat, ordered list of the currently visible images for lightbox navigation.
  const visibleImages = useMemo(() => {
    const list = [];
    for (const folder of visibleFolders) {
      for (const file of folder.files) {
        list.push({ ...file, index: list.length, folder: folder.title });
      }
    }
    return list;
  }, [visibleFolders]);

  // Lets a thumbnail find its position within visibleImages.
  const indexByUrl = useMemo(() => {
    const map = new Map();
    for (const image of visibleImages) map.set(image.url, image.index);
    return map;
  }, [visibleImages]);

  const isOpen = activeIndex >= 0 && activeIndex < visibleImages.length;
  const active = isOpen ? visibleImages[activeIndex] : null;

  const closeRef = useRef(null);
  const restoreFocusRef = useRef(null);

  // Switching filters resets scroll so you never land in empty space.
  const applyFilter = useCallback((id) => {
    setFilter(id);
    window.scrollTo({ top: 0 });
  }, []);

  const open = useCallback((index) => {
    restoreFocusRef.current = document.activeElement;
    setActiveIndex(index);
  }, []);
  const close = useCallback(() => setActiveIndex(-1), []);
  const next = useCallback(
    () => setActiveIndex((i) => (i + 1) % visibleImages.length),
    [visibleImages.length],
  );
  const prev = useCallback(
    () =>
      setActiveIndex(
        (i) => (i - 1 + visibleImages.length) % visibleImages.length,
      ),
    [visibleImages.length],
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

  // Swipe left/right to navigate the lightbox on touch devices.
  const touchStartRef = useRef(null);
  const onTouchStart = useCallback((e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);
  const onTouchEnd = useCallback(
    (e) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) next();
        else prev();
      }
    },
    [next, prev],
  );

  // Preload the neighbouring images so prev/next feels instant.
  useEffect(() => {
    if (!isOpen) return;
    for (const offset of [1, -1]) {
      const neighbour =
        visibleImages[
          (activeIndex + offset + visibleImages.length) % visibleImages.length
        ];
      if (neighbour) {
        const img = new Image();
        img.src = neighbour.url;
      }
    }
  }, [isOpen, activeIndex, visibleImages]);

  return (
    <div className="gallery-page">
      <header className="gallery-header">
        <nav className="gallery-nav" aria-label="Gallery filters">
          <button
            type="button"
            className={`gallery-filter${filter === "all" ? " is-active" : ""}`}
            aria-pressed={filter === "all"}
            onClick={() => applyFilter("all")}
          >
            All
            <span className="gallery-count">{totalImageCount}</span>
          </button>
          {folders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              className={`gallery-filter${
                filter === folder.id ? " is-active" : ""
              }`}
              aria-pressed={filter === folder.id}
              onClick={() => applyFilter(folder.id)}
            >
              {folder.title}
              <span className="gallery-count">{folder.files.length}</span>
            </button>
          ))}
        </nav>
        <a
          className="gallery-rss"
          href="/gallery.rss"
          title="Subscribe via RSS"
          aria-label="RSS feed"
        >
          RSS
        </a>
      </header>

      {visibleFolders.map((folder) => (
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
                onClick={() => open(indexByUrl.get(item.url))}
                aria-label={
                  item.world
                    ? `View ${item.title} - ${item.world}`
                    : `View ${item.title}`
                }
                title={item.world || undefined}
              >
                <img
                  src={item.thumbUrl}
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
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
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

          {visibleImages.length > 1 && (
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
              {active.world && (
                <span className="lightbox-world" title="VRChat world">
                  {active.worldId ? (
                    <a
                      href={`https://vrchat.com/home/world/${active.worldId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {active.world}
                    </a>
                  ) : (
                    active.world
                  )}
                </span>
              )}
              <span className="lightbox-meta">
                {active.folder} · {activeIndex + 1} / {visibleImages.length}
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

          {visibleImages.length > 1 && (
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
