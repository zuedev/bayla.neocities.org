import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import posts from "virtual:blog-posts";
import { formatDate } from "./blogUtils.js";
import "./Blog.css";

export default function Blog() {
  const [tag, setTag] = useState(null);

  const tags = useMemo(() => {
    const counts = new Map();
    for (const post of posts) {
      for (const t of post.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    return [...counts.keys()].sort();
  }, []);

  const visible = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;

  return (
    <main className="blog-main">
      <header className="blog-hero">
        <h1>Blog</h1>
        <p>Devlogs, VRChat notes, and occasional rambling.</p>
        <a className="blog-feed" href="/blog.rss">
          RSS feed
        </a>
      </header>

      {tags.length > 0 && (
        <nav className="blog-tags" aria-label="Filter posts by tag">
          <button
            type="button"
            className={`blog-tag${tag === null ? " is-active" : ""}`}
            onClick={() => setTag(null)}
          >
            All
          </button>
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              className={`blog-tag${tag === t ? " is-active" : ""}`}
              onClick={() => setTag(t === tag ? null : t)}
            >
              {t}
            </button>
          ))}
        </nav>
      )}

      {visible.length === 0 ? (
        <p className="blog-empty">No posts yet - check back soon!</p>
      ) : (
        <ul className="blog-list" role="list">
          {visible.map((post) => (
            <li key={post.slug}>
              <article className="blog-card">
                <h2 className="blog-card-title">
                  <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="blog-meta">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <span aria-hidden="true"> · </span>
                  <span>{post.readingMinutes} min read</span>
                  {post.draft && <span className="blog-draft">draft</span>}
                </p>
                {post.summary && (
                  <p className="blog-summary">{post.summary}</p>
                )}
                {post.tags.length > 0 && (
                  <p className="blog-card-tags">
                    {post.tags.map((t) => (
                      <span key={t} className="blog-tag-chip">
                        {t}
                      </span>
                    ))}
                  </p>
                )}
                <Link className="blog-readmore" to={`/blog/${post.slug}`}>
                  Read post &rarr;
                </Link>
              </article>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
