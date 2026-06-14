import { useEffect, useState } from "react";

const HEARTBEAT_URL =
  "https://ii4gqz8xmc.execute-api.eu-west-2.amazonaws.com/heartbeat";
const INTERVAL_MS = 10_000;

export default function APIHeartbeat() {
  const [status, setStatus] = useState("...");

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch(HEARTBEAT_URL);
        const text = await res.text();
        setStatus(text.trim() === "OK" ? "OK" : "ERR");
      } catch {
        setStatus("ERR");
      }
    }

    check();
    const id = setInterval(check, INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <span
      style={{
        position: "fixed",
        bottom: "8px",
        left: "8px",
        background: "#000",
        color: "#fff",
        fontSize: "11px",
        fontFamily: "monospace",
        padding: "2px 6px",
        borderRadius: "3px",
        opacity: 0.75,
        pointerEvents: "none",
        userSelect: "none",
        zIndex: 9999,
      }}
    >
      api {status}
    </span>
  );
}
