import "./styles.css";
import { renderHome } from "./pages/home.js";
import { renderGallery } from "./pages/gallery.js";

const app = document.getElementById("app");

const routes = {
  "": renderHome,
  "/": renderHome,
  "/gallery": renderGallery,
};

async function route() {
  const hash = window.location.hash.replace(/^#/, "");
  const handler = routes[hash] ?? routes["/"];
  document.body.classList.remove("gallery-page");
  app.innerHTML = "";
  await handler(app);
}

window.addEventListener("hashchange", route);
window.addEventListener("DOMContentLoaded", route);
