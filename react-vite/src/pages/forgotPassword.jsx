import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../assets/styles/login.css";
import logo from "../assets/logo.png";
import backendClient from "../services/api/backendClient";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [errorEmail, setErrorEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState(false);

  const validateEmail = (value) => {
    if (value.trim().length === 0) return "Email wajib diisi.";
    if (!emailRegex.test(value)) return "Format email tidak valid.";
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const error = validateEmail(email);
    setErrorEmail(error);
    if (error) return;

    setLoading(true);
    try {
      await backendClient.post("/forgot-password", { email });
      setSukses(true);
    } catch (err) {
      setErrorEmail(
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
          <h2>Lupa Password</h2>

          {sukses ? (
            <p className="deskripsi">
              Kalau email terdaftar, link untuk membuat password baru sudah
              dikirim. Cek kotak masuk emailmu.
            </p>
          ) : (
            <>
              <p className="deskripsi">
                Masukkan email akunmu, nanti kami kirim link untuk membuat
                password baru.
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="email">
                  E-Mail <span>*</span>
                </label>

                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contoh.username@gmail.com"
                />

                <span
                  className="error-label"
                  style={{ visibility: errorEmail ? "visible" : "hidden" }}
                >
                  {errorEmail || "-"}
                </span>

                <button type="submit" className="btn-masuk" disabled={loading}>
                  {loading ? "Mengirim..." : "Kirim Link Reset"}
                </button>
              </form>
            </>
          )}

          <button
            type="button"
            className="btn-daftar"
            onClick={() => navigate("/login")}
          >
            Kembali ke Login
          </button>
        </div>
      </main>
    </>
  );
}

export default ForgotPasswordPage;
