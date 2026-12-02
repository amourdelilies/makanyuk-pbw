import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaBars,
  FaBookmark,
  FaChevronDown,
  FaSignOutAlt,
  FaStar,
  FaTimes,
  FaUserCircle,
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  { label: 'Beranda', path: '/' },
  { label: 'Resep', path: '/resep' },
  { label: 'Kategori', path: '/kategori' },
  { label: 'Menu Planner', path: '/planner' },
  { label: 'Daftar Saya', path: '/daftar-saya' },
  { label: 'Achievement', path: '/achievement' },
];

export default function Navbar() {
  const { user, isLoggedIn, logout, bookmarks, achievementStats } = useApp();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Tutup dropdown saat klik di luar atau tekan tombol Escape (Prinsip UCD)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setShowDropdown(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isPathActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/beranda';
    }
    return location.pathname.startsWith(path);
  };

  const getTabClass = (path) =>
    `text-sm font-bold transition duration-200 pb-1 whitespace-nowrap ${
      isPathActive(path)
        ? 'text-green-700 border-b-2 border-green-700'
        : 'text-gray-500 hover:text-green-700'
    }`;

  const handleConfirmLogout = async () => {
    setShowDropdown(false);
    setMobileMenuOpen(false);

    const res = await Swal.fire({
      title: 'Keluar dari Akun?',
      text: 'Kamu tetap bisa masuk kembali kapan saja.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
    });

    if (res.isConfirmed) {
      await logout();
      navigate('/login');
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* AREA KIRI: Brand Logo */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 shrink-0"
        >
          <span className="text-xl sm:text-2xl font-black text-green-700 tracking-tight">
            MakanYuk!
          </span>
        </Link>

        {/* AREA TENGAH: Menu Navigasi Desktop */}
        <div className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <Link key={item.path} to={item.path} className={getTabClass(item.path)}>
              <span>{item.label}</span>
              {item.path === '/daftar-saya' && bookmarks.length > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-extrabold bg-green-100 text-green-800 rounded-full">
                  {bookmarks.length}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* AREA KANAN: Badge Bintang, Akun, & Hamburger Mobile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Live Badge Bintang Achievement */}
          <Link
            to="/achievement"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-700 px-3 py-1.5 rounded-xl transition text-xs font-extrabold"
            title="Lihat progres bintang Achievement"
          >
            <FaStar className="text-amber-500 text-xs" />
            <span>{achievementStats.totalStars}</span>
            <span className="hidden sm:inline">Bintang</span>
          </Link>

          {!isLoggedIn ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="text-gray-600 hover:text-green-700 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="bg-green-700 hover:bg-green-800 text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-sm transition"
              >
                Daftar
              </Link>
            </div>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowDropdown((prev) => !prev)}
                aria-expanded={showDropdown}
                aria-label="Menu profil pengguna"
                className="flex items-center gap-2 bg-gray-50 hover:bg-green-50/60 border border-gray-200/80 px-2.5 py-1.5 rounded-2xl transition cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-green-700 text-white text-xs font-black flex items-center justify-center">
                  {initials}
                </span>
                <span className="hidden sm:block text-xs font-bold text-gray-700 max-w-28 truncate">
                  {user?.name}
                </span>
                <FaChevronDown className="text-[10px] text-gray-400" />
              </button>

              {showDropdown && (
                <div className="absolute right-0 top-12 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50 animate-fade-in">
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-xs font-extrabold text-gray-800 truncate">{user?.name}</p>
                    <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-green-700 transition"
                  >
                    <FaUserCircle className="text-gray-400" />
                    <span>Dashboard & Profil</span>
                  </Link>
                  <Link
                    to="/daftar-saya"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-green-700 transition"
                  >
                    <FaBookmark className="text-gray-400" />
                    <span>Daftar Resep Saya ({bookmarks.length})</span>
                  </Link>
                  <hr className="border-gray-100 my-1" />
                  <button
                    type="button"
                    onClick={handleConfirmLogout}
                    className="w-full flex items-center gap-2.5 text-left px-4 py-2.5 text-xs sm:text-sm font-bold text-red-600 hover:bg-red-50 transition cursor-pointer"
                  >
                    <FaSignOutAlt />
                    <span>Keluar Akun</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tombol Hamburger Navigasi Mobile (Penting untuk UCD Mobile!) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
          >
            {mobileMenuOpen ? <FaTimes className="text-base" /> : <FaBars className="text-base" />}
          </button>
        </div>
      </nav>

      {/* PANEL MENU MOBILE RESPONSIF */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 px-4 pt-3 pb-5 space-y-2 shadow-lg animate-fade-in">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition ${
                isPathActive(item.path)
                  ? 'bg-green-50 text-green-700'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span>{item.label}</span>
              {item.path === '/daftar-saya' && bookmarks.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-extrabold bg-green-700 text-white rounded-full">
                  {bookmarks.length}
                </span>
              )}
            </Link>
          ))}

          {!isLoggedIn ? (
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl border border-gray-200 font-bold text-sm text-gray-700 hover:bg-gray-50"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl bg-green-700 text-white font-bold text-sm hover:bg-green-800"
              >
                Daftar
              </Link>
            </div>
          ) : (
            <div className="pt-3 border-t border-gray-100 space-y-2">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Dashboard Saya ({user?.name})
              </Link>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50"
              >
                Keluar Akun
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
