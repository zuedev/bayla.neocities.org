import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import posts from "virtual:blog-posts";
import { formatDate } from "./blogUtils.js";
import "highlight.js/styles/atom-one-dark.css";
import "./Blog.css";

export default function BlogPost() {
  const { slug } = useParams();
  const index = posts.findIndex((p) => p.slug === slug);
  const post = index === -1 ? null : posts[index];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    const previous = document.title;
    document.title = `${post.title} - bayla`;
    return () => {
      document.title = previous;
    };
  }, [post]);

  if (!post) {
    return (
      <main className="blog-main">
        <header className="blog-hero">
          <h1>Post not found</h1>
          <p>That post doesn't exist, or it may have been unpublished.</p>
        </header>
        <p>
          <Link to="/blog">&larr; Back to the blog</Link>
        </p>
      </main>
    );
  }

  // Posts are authored in this repo, so their rendered HTML is trusted content.
  const newer = posts[index - 1];
  const older = posts[index + 1];

  return (
    <main className="blog-main">
      <p className="blog-back">
        <Link to="/blog">&larr; All posts</Link>
      </p>

      <article className="blog-post" style={{ fontFamily: post.fontFamily || "inherit" }}>
        <header className="blog-post-header">
          <h1>{post.title}</h1>
          <p className="blog-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true"> · </span>
            <span>{post.readingMinutes} min read</span>
            {post.draft && <span className="blog-draft">draft</span>}
          </p>
          {post.tags.length > 0 && (
            <p className="blog-card-tags">
              {post.tags.map((t) => (
                <span key={t} className="blog-tag-chip">
                  {t}
                </span>
              ))}
            </p>
          )}
        </header>

        <div
          className="blog-content"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </article>

      {(newer || older) && (
        <nav className="blog-pager" aria-label="More posts">
          {older ? (
            <Link className="blog-pager-link" to={`/blog/${older.slug}`}>
              &larr; {older.title}
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link
              className="blog-pager-link blog-pager-link--next"
              to={`/blog/${newer.slug}`}
            >
              {newer.title} &rarr;
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
