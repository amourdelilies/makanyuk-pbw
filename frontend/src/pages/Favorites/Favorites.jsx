import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBookmark, FaClock, FaFireAlt, FaSearch, FaTrashAlt, FaUtensils } from 'react-icons/fa';
import { useApp } from '../../context/AppContext';
import { FALLBACK_RECIPE_IMAGE } from '../../utils/getRecipeImage';

export default function Favorites() {
  const { bookmarks, toggleBookmark } = useApp();
  const [filterQuery, setFilterQuery] = useState('');

  const filteredBookmarks = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return bookmarks;
    return bookmarks.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
    );
  }, [bookmarks, filterQuery]);

  return (
    <div className="space-y-8 min-h-[70vh] py-4 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full">
            <FaBookmark className="text-[10px]" />
            <span>Koleksi Tersimpan</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">
            Daftar Resep Saya ({bookmarks.length})
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Kumpulan resep favorit pilihanmu yang siap dimasak kapan saja.
          </p>
        </div>

        {bookmarks.length > 0 && (
          <div className="relative w-full sm:w-72">
            <FaSearch className="absolute left-3.5 top-3.5 text-gray-400 text-xs" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Cari di koleksi tersimpan..."
              className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-4 text-xs sm:text-sm outline-none focus:border-green-700 transition"
            />
          </div>
        )}
      </div>

      {/* Isi Koleksi */}
      {bookmarks.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-gray-200 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-green-50 text-green-700 flex items-center justify-center text-2xl">
            <FaUtensils />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-extrabold text-gray-800">
              Belum Ada Resep yang Disimpan
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              Klik ikon pita simpan pada kartu resep mana pun untuk menyimpannya di sini dan membuka lencana <strong>Beginner Chef</strong>!
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/resep"
              className="inline-block bg-green-700 hover:bg-green-800 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md transition"
            >
              Jelajahi Resep Sekarang
            </Link>
          </div>
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-gray-100">
          <p className="text-sm font-semibold text-gray-500">
            Tidak ada resep tersimpan yang cocok dengan kata kunci &ldquo;{filterQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookmarks.map((recipe) => {
            const isNumericId = /^\d+$/.test(String(recipe.id));
            const detailUrl = isNumericId
              ? `/resep?id=${encodeURIComponent(recipe.id)}`
              : `/resep?cari=${encodeURIComponent(recipe.title)}`;

            return (
              <div
                key={recipe.id}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                  <Link to={detailUrl} state={{ recipe }}>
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
                  </Link>
                  <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-green-800 text-[10px] font-extrabold px-3 py-1 rounded-full shadow-xs">
                    {recipe.category || 'Nusantara'}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(recipe)}
                    title="Hapus dari Daftar Saya"
                    aria-label={`Hapus ${recipe.title} dari Daftar Saya`}
                    className="absolute top-3 right-3 p-2 bg-white/95 hover:bg-red-50 text-red-500 rounded-full shadow-sm transition cursor-pointer"
                  >
                    <FaTrashAlt className="text-xs" />
                  </button>
                </div>

                <div className="p-5 flex flex-col grow justify-between space-y-4">
                  <Link to={detailUrl} state={{ recipe }}>
                    <h3 className="font-extrabold text-gray-800 text-base group-hover:text-green-700 transition line-clamp-2">
                      {recipe.title}
                    </h3>
                  </Link>

                  <div className="space-y-3">
                    <div className="flex items-center gap-4 text-xs font-bold text-gray-500 border-t border-gray-50 pt-3">
                      <span className="flex items-center gap-1.5">
                        <FaClock className="text-green-600/70" /> {recipe.time || 25} mnt
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FaFireAlt className="text-orange-400" /> {recipe.calories || 320} kkal
                      </span>
                    </div>

                    <Link
                      to={detailUrl}
                      state={{ recipe }}
                      className="block text-center w-full bg-green-700 hover:bg-green-800 text-white text-xs sm:text-sm font-bold py-2.5 rounded-xl transition"
                    >
                      Buka Panduan Masak
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
