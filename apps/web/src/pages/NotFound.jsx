import { Link } from "react-router-dom";
import "./NotFound.css";

export default function NotFound() {
  return (
    <main className="notfound-main">
      <p className="notfound-code">404</p>
      <h1>Page not found</h1>
      <p>That page doesn't exist — or maybe it moved.</p>
      <Link className="notfound-cta" to="/">
        ← Back to home
      </Link>
    </main>
  );
}
