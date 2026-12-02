import { Link, useRouteError } from 'react-router-dom';
import { FaArrowLeft, FaUtensils } from 'react-icons/fa';

export default function NotFound() {
  const routeError = useRouteError();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16 animate-fade-in">
      <div className="w-20 h-20 rounded-3xl bg-green-50 text-green-700 flex items-center justify-center text-3xl shadow-sm mb-6">
        <FaUtensils />
      </div>

      <span className="text-xs font-extrabold uppercase tracking-widest text-green-700 bg-green-50 px-3 py-1 rounded-full">
        Halaman Tidak Ditemukan (404)
      </span>

      <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mt-4 tracking-tight">
        Ups, Menu Ini Belum Tersedia di Dapur!
      </h1>

      <p className="text-sm sm:text-base text-gray-500 max-w-md mt-3 leading-relaxed">
        {routeError?.statusText ||
          'Tautan yang kamu tuju mungkin sudah dipindahkan atau salah ketik. Yuk kembali ke halaman utama untuk mencari inspirasi masakan lainnya!'}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md transition"
        >
          <FaArrowLeft className="text-xs" />
          <span>Kembali ke Beranda</span>
        </Link>
        <Link
          to="/resep"
          className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-bold text-sm px-6 py-3 rounded-xl transition"
        >
          <span>Jelajahi Resep</span>
        </Link>
      </div>
    </div>
  );
}
