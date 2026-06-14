import { useEffect, useState } from "react";

const HEARTBEAT_URL =
  "https://ii4gqz8xmc.execute-api.eu-west-2.amazonaws.com/heartbeat";
const INTERVAL_MS = 10_000;

const COLOR = { checking: "#facc15", ok: "#22c55e", err: "#ef4444" };

export default function APIHeartbeat() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    async function check() {
      setStatus("checking");
      try {
        const res = await fetch(HEARTBEAT_URL);
        const text = await res.text();
        setStatus(text.trim() === "OK" ? "ok" : "err");
      } catch {
        setStatus("err");
      }
    }

    check();
    const id = setInterval(check, INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <style>{`
        @keyframes hb-ping {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.6); opacity: 0.3; }
        }
        @keyframes hb-pop {
          0% { transform: scale(1); }
          40% { transform: scale(1.6); }
          100% { transform: scale(1); }
        }
      `}</style>
      <span
        key={status}
        title={`API: ${status}`}
        style={{
          position: "fixed",
          bottom: "10px",
          left: "10px",
          width: "10px",
          height: "10px",
          borderRadius: "50%",
          background: COLOR[status],
          opacity: 0.85,
          pointerEvents: "none",
          zIndex: 9999,
          animation:
            status === "checking"
              ? "hb-ping 0.9s ease-in-out infinite"
              : "hb-pop 0.25s ease-out",
        }}
      />
    </>
  );
}
