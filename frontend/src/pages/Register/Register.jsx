import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaEnvelope, FaEye, FaEyeSlash, FaLock, FaUser } from 'react-icons/fa';
import { useApp } from '../../context/AppContext';

export default function Register() {
  const { isLoggedIn, register } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  if (isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setErrorMessage('Seluruh kolom pendaftaran wajib diisi.');
      return;
    }

    if (cleanName.length < 2) {
      setErrorMessage('Nama lengkap minimal terdiri dari 2 karakter.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Kata sandi minimal 8 karakter demi keamanan akun Anda.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi kata sandi belum cocok. Silakan periksa kembali.');
      return;
    }

    try {
      setLoading(true);
      const result = await register({ name: cleanName, email: cleanEmail, password });

      if (result.requiresConfirmation) {
        setSuccessMessage(
          'Pendaftaran berhasil! Silakan cek kotak masuk email Anda untuk konfirmasi sebelum masuk.'
        );
      } else if (result.session) {
        setSuccessMessage('Akun berhasil dibuat! Mengalihkan ke Dashboard...');
        setTimeout(() => navigate('/dashboard', { replace: true }), 900);
      } else {
        setSuccessMessage('Akun berhasil didaftarkan! Silakan masuk menggunakan akun baru Anda.');
        setTimeout(() => navigate('/login'), 1200);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Gagal mendaftarkan akun baru. Silakan coba sesaat lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/80 p-4 sm:p-6 font-sans animate-fade-in">
      {/* Navigasi Kembali ke Beranda */}
      <div className="w-full max-w-4xl mb-4 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-600 hover:text-green-700 transition px-3 py-2 rounded-xl hover:bg-white"
        >
          <FaArrowLeft className="text-xs" />
          <span>Kembali ke Beranda</span>
        </Link>
        <Link to="/" className="text-lg font-black text-green-700 tracking-tight">
          MakanYuk!
        </Link>
      </div>

      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[560px]">
        {/* PANEL BANNER KIRI */}
        <div className="w-full md:w-2/5 bg-gradient-to-br from-green-700 to-green-900 text-white p-8 sm:p-12 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="space-y-5 relative z-10 max-w-xs">
            <span className="inline-block text-xs font-black tracking-widest text-green-200 uppercase bg-white/10 px-3 py-1 rounded-full">
              MakanYuk!
            </span>
            <h2 className="text-3xl font-black tracking-tight leading-tight">
              Sudah Punya Akun?
            </h2>
            <p className="text-sm text-green-100 leading-relaxed">
              Silakan masuk menggunakan akun pribadimu untuk melanjutkan petualangan memasak sehat setiap hari.
            </p>
            <Link
              to="/login"
              className="inline-block border-2 border-white hover:bg-white hover:text-green-800 text-white font-bold text-sm px-8 py-3 rounded-full transition duration-200"
            >
              Masuk di Sini
            </Link>
          </div>
        </div>

        {/* PANEL FORMULIR DAFTAR */}
        <div className="w-full md:w-3/5 p-8 sm:p-12 flex flex-col justify-center items-center bg-white">
          <div className="w-full max-w-sm space-y-5">
            <div className="text-center">
              <h1 className="text-3xl font-black text-green-700 tracking-tight">
                Buat Akun Baru
              </h1>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                Gratis selamanya untuk menyimpan resep & jadwal menu harianmu.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="bg-red-50 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl border border-red-100"
              >
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="bg-green-50 text-green-800 text-xs font-semibold px-4 py-3 rounded-xl border border-green-200"
              >
                {successMessage}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="reg-name" className="block text-xs font-bold text-gray-600">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <FaUser className="absolute left-4 top-3.5 text-gray-400 text-xs" />
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Andini Putri"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-800 outline-none focus:bg-white focus:border-green-700 focus:ring-2 focus:ring-green-100 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="reg-email" className="block text-xs font-bold text-gray-600">
                  Alamat Email
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-3.5 text-gray-400 text-xs" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contoh@email.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-800 outline-none focus:bg-white focus:border-green-700 focus:ring-2 focus:ring-green-100 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="reg-password" className="block text-xs font-bold text-gray-600">
                  Kata Sandi
                </label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-3.5 text-gray-400 text-xs" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-11 text-sm text-gray-800 outline-none focus:bg-white focus:border-green-700 focus:ring-2 focus:ring-green-100 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600 p-1"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="reg-confirm" className="block text-xs font-bold text-gray-600">
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-3.5 text-gray-400 text-xs" />
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-800 outline-none focus:bg-white focus:border-green-700 focus:ring-2 focus:ring-green-100 transition"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-700 hover:bg-green-800 text-white font-bold text-sm py-3.5 rounded-xl shadow-md shadow-green-700/20 transition disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Memproses pendaftaran...' : 'Daftar Sekarang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
