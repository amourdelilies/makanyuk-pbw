import { Link, useNavigate } from 'react-router-dom';
import {
  FaBookmark,
  FaCalendarAlt,
  FaCloud,
  FaClock,
  FaFireAlt,
  FaSignOutAlt,
  FaStar,
  FaUserEdit,
  FaUtensils,
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import { useApp } from '../../context/AppContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { FALLBACK_RECIPE_IMAGE } from '../../utils/getRecipeImage';

export default function Dashboard() {
  const {
    user,
    logout,
    updateProfileName,
    bookmarks,
    plannedDaysCount,
    achievementStats,
  } = useApp();
  const navigate = useNavigate();

  const formattedJoinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
      })
    : 'Pengguna Aktif';

  const initials = (user?.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleEditProfile = async () => {
    const { value: newName } = await Swal.fire({
      title: 'Ubah Nama Profil',
      input: 'text',
      inputLabel: 'Nama Lengkap',
      inputValue: user?.name || '',
      showCancelButton: true,
      confirmButtonText: 'Simpan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#15803d',
      inputValidator: (val) => {
        if (!val || val.trim().length < 2) {
          return 'Nama minimal terdiri dari 2 karakter.';
        }
        return null;
      },
    });

    if (newName && newName.trim() !== user?.name) {
      try {
        await updateProfileName(newName.trim());
        Swal.fire({
          title: 'Berhasil!',
          text: 'Nama profil Anda telah diperbarui.',
          icon: 'success',
          confirmButtonColor: '#15803d',
          timer: 1500,
        });
      } catch (err) {
        Swal.fire({
          title: 'Gagal Menyimpan',
          text: err.message || 'Terjadi kendala saat memperbarui profil.',
          icon: 'error',
          confirmButtonColor: '#15803d',
        });
      }
    }
  };

  const handleLogout = async () => {
    const res = await Swal.fire({
      title: 'Keluar dari Akun?',
      text: 'Kamu bisa masuk kembali kapan pun dibutuhkan.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
    });

    if (res.isConfirmed) {
      await logout();
      navigate('/login');
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-4 animate-fade-in min-h-[75vh]">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* KOLOM KIRI: Kartu Profil */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-green-700 to-emerald-600 text-white text-2xl font-black flex items-center justify-center shadow-md">
                {initials}
              </div>
              <button
                type="button"
                onClick={handleEditProfile}
                title="Ubah Nama Profil"
                aria-label="Ubah Nama Profil"
                className="absolute bottom-0 right-0 bg-white text-green-700 border border-gray-200 p-2 rounded-full shadow-md text-xs hover:scale-110 transition cursor-pointer"
              >
                <FaUserEdit />
              </button>
            </div>

            <div>
              <h1 className="font-black text-gray-800 text-lg leading-tight">{user?.name}</h1>
              <p className="text-gray-400 text-xs mt-1 truncate">{user?.email}</p>
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-2 text-[11px] text-gray-500 font-semibold">
              <div className="flex items-center justify-center gap-1.5">
                <FaCalendarAlt className="text-green-700" />
                <span>Bergabung {formattedJoinDate}</span>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-green-700 bg-green-50 py-1 px-2.5 rounded-full">
                <FaCloud className="text-xs" />
                <span>
                  {isSupabaseConfigured && user?.provider === 'supabase'
                    ? 'Tersinkronisasi Cloud'
                    : 'Tersimpan di Perangkat'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full mt-2 flex items-center justify-center gap-2 bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 font-bold text-xs py-2.5 rounded-xl transition cursor-pointer"
            >
              <FaSignOutAlt />
              <span>Keluar Akun</span>
            </button>
          </div>
        </div>

        {/* KOLOM KANAN: Ringkasan Aktivitas & Koleksi */}
        <div className="lg:col-span-3 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/daftar-saya"
              className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition flex items-center gap-4"
            >
              <div className="p-3 bg-green-50 rounded-xl text-green-700 text-lg">
                <FaBookmark />
              </div>
              <div>
                <span className="text-gray-400 text-[11px] font-bold block uppercase tracking-wider">
                  Tersimpan
                </span>
                <span className="text-xl font-black text-gray-800">
                  {bookmarks.length} Resep
                </span>
              </div>
            </Link>

            <Link
              to="/planner"
              className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition flex items-center gap-4"
            >
              <div className="p-3 bg-amber-50 rounded-xl text-amber-700 text-lg">
                <FaUtensils />
              </div>
              <div>
                <span className="text-gray-400 text-[11px] font-bold block uppercase tracking-wider">
                  Menu Planner
                </span>
                <span className="text-xl font-black text-gray-800">
                  {plannedDaysCount} / 7 Hari
                </span>
              </div>
            </Link>

            <Link
              to="/achievement"
              className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition flex items-center gap-4"
            >
              <div className="p-3 bg-yellow-50 rounded-xl text-yellow-600 text-lg">
                <FaStar />
              </div>
              <div>
                <span className="text-gray-400 text-[11px] font-bold block uppercase tracking-wider">
                  Achievement
                </span>
                <span className="text-xl font-black text-gray-800">
                  {achievementStats.totalStars} Bintang
                </span>
              </div>
            </Link>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="font-black text-gray-800 text-lg">Resep Tersimpan Terbaru</h2>
              <Link to="/daftar-saya" className="text-green-700 text-xs font-bold hover:underline">
                Lihat Semua &rarr;
              </Link>
            </div>

            {bookmarks.length === 0 ? (
              <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-gray-600">
                  Kamu belum menyimpan resep favorit.
                </p>
                <Link
                  to="/resep"
                  className="inline-block bg-green-700 hover:bg-green-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
                >
                  Cari Resep Pertamamu
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {bookmarks.slice(0, 6).map((recipe) => {
                  const isNumericId = /^\d+$/.test(String(recipe.id));
                  const detailUrl = isNumericId
                    ? `/resep?id=${encodeURIComponent(recipe.id)}`
                    : `/resep?cari=${encodeURIComponent(recipe.title)}`;

                  return (
                    <Link
                      key={recipe.id}
                      to={detailUrl}
                      state={{ recipe }}
                      className="group bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition duration-300 block"
                    >
                      <div className="h-36 bg-gray-100 overflow-hidden relative">
                        <img
                          src={recipe.image || FALLBACK_RECIPE_IMAGE}
                          alt={recipe.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      </div>
                      <div className="p-4 space-y-2.5">
                        <h3 className="font-bold text-gray-800 text-sm line-clamp-1 group-hover:text-green-700 transition">
                          {recipe.title}
                        </h3>
                        <div className="flex items-center gap-3 text-[11px] font-bold text-gray-400 border-t border-gray-50 pt-2">
                          <span className="flex items-center gap-1">
                            <FaClock className="text-green-600/70" /> {recipe.time || 25} mnt
                          </span>
                          <span className="flex items-center gap-1">
                            <FaFireAlt className="text-orange-400" /> {recipe.calories || 320} kkal
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
