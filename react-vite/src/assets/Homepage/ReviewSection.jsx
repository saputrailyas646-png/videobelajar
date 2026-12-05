import { useEffect, useState } from "react";
import backendClient from "../../services/api/backendClient";

function ReviewSection({ courseId }) {
  const [summary, setSummary] = useState(null);

  // isi form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  // ambil ringkasan dari server
  const loadSummary = () => {
    backendClient
      .get(`/course/${courseId}/reviews`)
      .then((res) => setSummary(res.data))
      .catch(() => setSummary(null));
  };

  useEffect(() => {
    loadSummary();
  }, [courseId]);

  // kirim review ke server
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setMessage("");
    try {
      await backendClient.post(`/course/${courseId}/review`, {
        rating,
        comment,
      });
      setMessage("Review berhasil dikirim, terima kasih!");
      setComment("");
      loadSummary(); // ambil ulang supaya angka langsung berubah
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setMessage("Silakan login dulu untuk memberi review.");
      } else if (status === 409) {
        setMessage("Kamu sudah memberi review untuk kursus ini.");
      } else {
        setMessage("Gagal mengirim review. Coba lagi.");
      }
    } finally {
      setSending(false);
    }
  };

  if (!summary) return <p>Memuat rating...</p>;

  return (
    <div>
      <h3>
        {Number(summary.average).toFixed(1)} ★ ({summary.total} review)
      </h3>

      {summary.stars.map((s) => (
        <div
          key={s.star}
          style={{ display: "flex", alignItems: "center", gap: 8 }}
        >
          <span>{s.star} ★</span>
          <div style={{ flex: 1, background: "#e5e5e5", height: 8 }}>
            <div
              style={{
                width: `${s.percent}%`,
                background: "#f5a623",
                height: 8,
              }}
            />
          </div>
          <span>{s.percent}%</span>
        </div>
      ))}

      <div style={{ marginTop: 20 }}>
        {summary.reviews && summary.reviews.length > 0 ? (
          summary.reviews.map((r) => (
            <div
              key={r.id}
              style={{ borderTop: "1px solid #e5e5e5", padding: "8px 0" }}
            >
              <strong>{r.name}</strong> <span>{r.rating} ★</span>
              {r.comment && <p style={{ margin: "4px 0 0" }}>{r.comment}</p>}
            </div>
          ))
        ) : (
          <p>Belum ada review.</p>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
        <p>Beri review kamu:</p>

        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          <option value={5}>5 ★</option>
          <option value={4}>4 ★</option>
          <option value={3}>3 ★</option>
          <option value={2}>2 ★</option>
          <option value={1}>1 ★</option>
        </select>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tulis komentar kamu (boleh dikosongkan)"
          rows={3}
          style={{ display: "block", width: "100%", marginTop: 8 }}
        />

        <button type="submit" disabled={sending} style={{ marginTop: 8 }}>
          {sending ? "Mengirim..." : "Kirim Review"}
        </button>

        {message && <p style={{ marginTop: 8 }}>{message}</p>}
      </form>
    </div>
  );
}

export default ReviewSection;
