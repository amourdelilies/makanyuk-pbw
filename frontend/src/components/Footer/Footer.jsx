import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto text-gray-600">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {/* Kolom 1: Branding */}
        <div className="space-y-3">
          <Link to="/" className="text-2xl font-black text-green-700 tracking-tight inline-block">
            MakanYuk!
          </Link>
          <p className="text-sm text-gray-500 leading-relaxed">
            Solusi cerdas untuk dapur Anda — cari resep dari bahan sisa di kulkas, atur jadwal menu mingguan, dan masak sehat setiap hari.
          </p>
        </div>

        {/* Kolom 2: Navigasi Utama */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold text-green-700 uppercase tracking-wider">
            Jelajahi Fitur
          </h3>
          <ul className="space-y-2 text-sm font-medium">
            <li>
              <Link to="/resep" className="hover:text-green-700 transition">
                Indeks Resep Nusantara
              </Link>
            </li>
            <li>
              <Link to="/kategori" className="hover:text-green-700 transition">
                Kategori Hidangan
              </Link>
            </li>
            <li>
              <Link to="/planner" className="hover:text-green-700 transition">
                Weekly Menu Planner
              </Link>
            </li>
          </ul>
        </div>

        {/* Kolom 3: Koleksi Personal */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold text-green-700 uppercase tracking-wider">
            Ruang Personal
          </h3>
          <ul className="space-y-2 text-sm font-medium">
            <li>
              <Link to="/daftar-saya" className="hover:text-green-700 transition">
                Daftar Resep Tersimpan
              </Link>
            </li>
            <li>
              <Link to="/achievement" className="hover:text-green-700 transition">
                Bintang Achievement
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-green-700 transition">
                Dashboard Akun
              </Link>
            </li>
          </ul>
        </div>

        {/* Kolom 4: Bantuan Cepat */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold text-green-700 uppercase tracking-wider">
            Tips Dapur Cepat
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            Bingung mengganti bahan masakan yang habis? Klik ikon robot <strong>YukBot</strong> di pojok kanan bawah layar kapan saja!
          </p>
        </div>
      </div>

      {/* Hak Cipta Bawah */}
      <div className="border-t border-gray-100 py-6 px-4 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} MakanYuk! &mdash; Platform Resep &amp; Perencana Menu Masakan Indonesia.
      </div>
    </footer>
  );
}
