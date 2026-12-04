import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import "../assets/styles/login.css";
import logo from "../assets/logo.png";
import backendClient from "../services/api/backendClient";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    if (password !== konfirmasi) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await backendClient.post("/reset-password", {
        token,
        newPassword: password,
      });
      setSukses(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal terhubung ke server. Coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <nav className="navbar">
        <img src={logo} alt="logo" className="imglogo" />
      </nav>

      <main className="login-container">
        <div className="login-box">
          <h2>Buat Password Baru</h2>

          {!token ? (
            <p className="deskripsi">
              Link tidak valid. Minta link reset baru dari halaman Lupa
              Password.
            </p>
          ) : sukses ? (
            <p className="deskripsi">
              Password berhasil diubah. Silakan masuk dengan password barumu.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="password">
                Password Baru <span>*</span>
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
              />

              <label htmlFor="konfirmasi">
                Ulangi Password Baru <span>*</span>
              </label>
              <input
                type="password"
                id="konfirmasi"
                value={konfirmasi}
                onChange={(e) => setKonfirmasi(e.target.value)}
                placeholder="Ketik ulang password baru"
              />

              <span
                className="error-label"
                style={{ visibility: error ? "visible" : "hidden" }}
              >
                {error || "-"}
              </span>

              <button type="submit" className="btn-masuk" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan Password"}
              </button>
            </form>
          )}

          <button
            type="button"
            className="btn-daftar"
            onClick={() => navigate("/login")}
          >
            Ke Halaman Login
          </button>
        </div>
      </main>
    </>
  );
}

export default ResetPasswordPage;
