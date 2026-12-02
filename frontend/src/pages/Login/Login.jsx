import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaEnvelope, FaEye, FaEyeSlash, FaLock } from 'react-icons/fa';
import { useApp } from '../../context/AppContext';

export default function Login() {
  const { isLoggedIn, login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  if (isLoggedIn) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Alamat email dan kata sandi wajib diisi.');
      return;
    }

    try {
      setLoading(true);
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Gagal masuk ke akun. Silakan periksa kembali data Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/80 p-4 sm:p-6 font-sans animate-fade-in">
      {/* Navigasi Kembali ke Beranda (Prinsip UCD: User Control & Freedom) */}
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

      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[540px]">
        {/* FORM LOGIN */}
        <div className="w-full md:w-3/5 p-8 sm:p-12 flex flex-col justify-center items-center bg-white">
          <div className="w-full max-w-sm space-y-6">
            <div className="text-center">
              <h1 className="text-3xl font-black text-green-700 tracking-tight">
                Masuk ke Akun
              </h1>
              <p className="text-gray-500 text-xs sm:text-sm mt-1.5">
                Akses koleksi resep tersimpan, jadwal makan, dan progres bintangmu.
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

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-xs font-bold text-gray-600">
                  Alamat Email
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-800 outline-none focus:bg-white focus:border-green-700 focus:ring-2 focus:ring-green-100 transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-xs font-bold text-gray-600">
                  Kata Sandi
                </label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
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

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-xl shadow-md shadow-green-700/15 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Memverifikasi akun...' : 'Masuk Sekarang'}
              </button>
            </form>

            <p className="text-center text-xs text-gray-500 md:hidden">
              Belum punya akun?{' '}
              <Link to="/register" className="text-green-700 font-bold hover:underline">
                Daftar di sini
              </Link>
            </p>
          </div>
        </div>

        {/* PANEL AJAKAN DAFTAR */}
        <div className="w-full md:w-2/5 bg-gradient-to-br from-green-700 to-green-900 text-white p-8 sm:p-12 flex flex-col justify-center items-center text-center">
          <div className="space-y-5 max-w-xs">
            <span className="inline-block text-xs font-black tracking-widest text-green-200 uppercase bg-white/10 px-3 py-1 rounded-full">
              MakanYuk!
            </span>
            <h2 className="text-3xl font-black leading-tight">Halo, Teman Masak!</h2>
            <p className="text-sm text-green-100 leading-relaxed">
              Belum memiliki akun? Daftarkan dirimu secara gratis untuk menyimpan resep favorit dan menyusun jadwal menu mingguan.
            </p>
            <Link
              to="/register"
              className="inline-block border-2 border-white hover:bg-white hover:text-green-800 px-8 py-3 rounded-full font-bold text-sm transition duration-200"
            >
              Buat Akun Baru
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
