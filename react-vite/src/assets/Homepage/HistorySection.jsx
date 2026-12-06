import { useEffect, useState } from "react";
import backendClient from "../../services/api/backendClient";

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistorySection({ refreshKey, onUndone }) {
  const [histories, setHistories] = useState([]);
  const [message, setMessage] = useState("");

  async function loadHistories() {
    try {
      const res = await backendClient.get("/history");
      const list = Array.isArray(res.data)
        ? res.data
        : res.data.histories || [];
      setHistories(list);
    } catch {
      setMessage("Gagal memuat riwayat.");
    }
  }

  useEffect(() => {
    loadHistories();
  }, [refreshKey]);

  async function handleUndo(id) {
    try {
      await backendClient.post(`/history/${id}/undo`);
      setMessage("Perubahan berhasil dibatalkan.");
      await loadHistories();
      if (onUndone) onUndone();
    } catch (err) {
      setMessage(err.response?.data?.message || "Gagal membatalkan.");
    }
  }

  return (
    <section className="kk-history">
      <h3 className="kk-history-title">Riwayat Perubahan</h3>
      {message && <p className="kk-history-msg">{message}</p>}
      {histories.length === 0 && <p>Belum ada riwayat.</p>}
      <ul className="kk-history-list">
        {histories.map((h) => (
          <li key={h.id} className="kk-history-item">
            <span>
              #{h.id} {h.action} kursus {h.courseId}
              <small className="kk-history-date">
                {" "}
                · {formatDate(h.createdAt)}
              </small>
            </span>
            {h.isUndone ? (
              <span className="kk-history-done">sudah dibatalkan</span>
            ) : (
              <button
                className="kk-history-undo"
                onClick={() => handleUndo(h.id)}
              >
                Undo
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
