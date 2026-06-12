import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import hljs from "highlight.js/lib/core";
import hljsJavaScript from "highlight.js/lib/languages/javascript";
import hljsXml from "highlight.js/lib/languages/xml";
import hljsCss from "highlight.js/lib/languages/css";
import hljsJson from "highlight.js/lib/languages/json";
import hljsBash from "highlight.js/lib/languages/bash";
import "highlight.js/styles/atom-one-dark.css";

hljs.registerLanguage("javascript", hljsJavaScript);
hljs.registerLanguage("xml", hljsXml);
hljs.registerLanguage("css", hljsCss);
hljs.registerLanguage("json", hljsJson);
hljs.registerLanguage("bash", hljsBash);

const EXT_LANG = {
  js: "javascript",
  jsx: "javascript",
  ts: "javascript",
  tsx: "javascript",
  css: "css",
  json: "json",
  html: "xml",
  md: null,
};

function getLang(path) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return EXT_LANG[ext] ?? null;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightCode(code, path) {
  const lang = getLang(path);
  if (lang) {
    try {
      return hljs.highlight(code, { language: lang }).value;
    } catch {
      // fall through to plain text
    }
  }
  return escapeHtml(code);
}

// Build a nested tree: { dirs: { name -> subtree }, files: [entry, ...] }
function buildTree(entries) {
  const root = { dirs: {}, files: [] };
  for (const entry of entries) {
    const parts = entry.path.split("/");
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!node.dirs[part]) node.dirs[part] = { dirs: {}, files: [] };
      node = node.dirs[part];
    }
    node.files.push(entry);
  }
  return root;
}

function FileTree({ tree, prefix, selected, onSelect, expanded, onToggle }) {
  const dirs = Object.entries(tree.dirs).sort(([a], [b]) => a.localeCompare(b));
  const files = [...tree.files].sort((a, b) => a.path.localeCompare(b.path));

  return (
    <ul className="source-tree-list">
      {dirs.map(([name, subtree]) => {
        const fullPath = prefix ? `${prefix}/${name}` : name;
        const isOpen = expanded.has(fullPath);
        return (
          <li key={name}>
            <button
              className="source-tree-btn source-tree-dir-btn"
              onClick={() => onToggle(fullPath)}
              aria-expanded={isOpen}
            >
              <span className="source-tree-arrow">{isOpen ? "▾" : "▸"}</span>
              {name}/
            </button>
            {isOpen && (
              <FileTree
                tree={subtree}
                prefix={fullPath}
                selected={selected}
                onSelect={onSelect}
                expanded={expanded}
                onToggle={onToggle}
              />
            )}
          </li>
        );
      })}
      {files.map((entry) => (
        <li key={entry.path}>
          <button
            className={`source-tree-btn source-tree-file-btn${selected?.path === entry.path ? " is-active" : ""}`}
            onClick={() => onSelect(entry)}
          >
            {entry.path.split("/").pop()}
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function Source() {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set());
  const [wrap, setWrap] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    fetch("/source-manifest.json")
      .then((r) => {
        if (!r.ok) throw new Error(r.statusText);
        return r.json();
      })
      .then((data) => {
        setEntries(data);
      })
      .catch(() =>
        setError(
          "Source manifest not found - run a production build to generate it.",
        ),
      );
  }, []);

  const tree = useMemo(() => (entries ? buildTree(entries) : null), [entries]);

  const selected = useMemo(() => {
    if (!entries) return null;
    const filePath = searchParams.get("file");
    if (filePath) return entries.find((e) => e.path === filePath) ?? null;
    return entries[0] ?? null;
  }, [entries, searchParams]);

  // Auto-expand top-level dirs and parent dirs of the selected file when tree loads.
  useEffect(() => {
    if (!tree) return;
    const toExpand = new Set(Object.keys(tree.dirs));
    const filePath = searchParams.get("file");
    if (filePath) {
      const parts = filePath.split("/");
      for (let i = 1; i < parts.length; i++) {
        toExpand.add(parts.slice(0, i).join("/"));
      }
    }
    setExpanded(toExpand);
  }, [tree]); // intentionally only on tree change

  const selectFile = useCallback(
    (entry) => setSearchParams({ file: entry.path }),
    [setSearchParams],
  );

  const toggleExpanded = useCallback((path) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  return (
    <div className="source-page">
      <div className="source-header">
        <Link to="/" className="source-back">
          ← Back
        </Link>
        <span className="source-title">Source</span>
        {selected && <span className="source-filepath">{selected.path}</span>}
        <button
          className={`source-wrap-btn${wrap ? " is-active" : ""}`}
          onClick={() => setWrap((w) => !w)}
          title="Toggle line wrap"
        >
          wrap
        </button>
      </div>
      <div className="source-body">
        <aside className="source-sidebar">
          {tree ? (
            <FileTree
              tree={tree}
              prefix=""
              selected={selected}
              onSelect={selectFile}
              expanded={expanded}
              onToggle={toggleExpanded}
            />
          ) : error ? (
            <p className="source-status">{error}</p>
          ) : (
            <p className="source-status">Loading…</p>
          )}
        </aside>
        <main className="source-main">
          {selected ? (
            <pre className={`source-code hljs${wrap ? " is-wrapped" : ""}`}>
              <code
                dangerouslySetInnerHTML={{
                  __html: highlightCode(selected.content, selected.path),
                }}
              />
            </pre>
          ) : error ? null : (
            <p className="source-status">Select a file to view its source.</p>
          )}
        </main>
      </div>
    </div>
  );
}
