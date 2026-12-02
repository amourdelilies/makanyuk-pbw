import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaBookmark,
  FaChevronDown,
  FaChevronUp,
  FaClock,
  FaFireAlt,
  FaRegBookmark,
  FaSearch,
  FaSlidersH,
  FaTimes,
} from 'react-icons/fa';
import { estimateRecipeMetrics, searchByIngredients } from '../../services/recipeApi';
import getRecipeImage, { FALLBACK_RECIPE_IMAGE } from '../../utils/getRecipeImage';
import { useApp } from '../../context/AppContext';

export default function SearchCard() {
  const { isBookmarked, toggleBookmark } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [maxDuration, setMaxDuration] = useState(60);
  const [maxCalories, setMaxCalories] = useState(800);

  const [daftarResep, setDaftarResep] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const cleaned = searchQuery.trim();
    if (!cleaned) return;

    setIsLoading(true);
    setErrorMessage('');
    setSubmittedQuery(cleaned);
    setHasSearched(true);

    try {
      const data = await searchByIngredients(cleaned, 30);
      const rawResults = data?.results || [];

      const filtered = rawResults.filter((item) => {
        const metrics = estimateRecipeMetrics(item);
        const durationOk = maxDuration >= 60 ? true : metrics.time <= maxDuration;
        const caloriesOk = metrics.calories <= maxCalories;
        return durationOk && caloriesOk;
      });

      setDaftarResep(filtered);
    } catch (err) {
      setErrorMessage(
        err.message || 'Maaf, pencarian sedang terkendala jaringan. Silakan coba lagi.'
      );
      setDaftarResep([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setSubmittedQuery('');
    setHasSearched(false);
    setDaftarResep([]);
    setErrorMessage('');
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Form Pencarian Utama */}
      <div className="w-full bg-white/95 rounded-2xl p-5 shadow-xl border border-gray-100 backdrop-blur-md text-gray-800 transition-all duration-300">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center">
            <div className="w-full flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50/60 px-4 py-3 focus-within:bg-white focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100 transition duration-200">
              <FaSearch className="text-gray-400 text-base shrink-0" />
              <input
                type="text"
                aria-label="Cari resep berdasarkan masakan atau bahan baku"
                placeholder="Ketik bahan di kulkas atau nama masakan (contoh: telur, tomat)..."
                className="w-full bg-transparent text-sm md:text-base text-gray-800 outline-none placeholder:text-gray-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Bersihkan pencarian"
                  className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                >
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>

            <div className="flex w-full md:w-auto gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                aria-expanded={showFilters}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border transition duration-200 whitespace-nowrap cursor-pointer ${
                  showFilters
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <FaSlidersH />
                <span>Filter</span>
                {showFilters ? (
                  <FaChevronUp className="text-xs" />
                ) : (
                  <FaChevronDown className="text-xs" />
                )}
              </button>

              <button
                type="submit"
                disabled={isLoading || !searchQuery.trim()}
                className="w-full md:w-auto bg-green-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md hover:bg-green-800 transition duration-200 whitespace-nowrap disabled:bg-gray-300 disabled:text-gray-500 cursor-pointer"
              >
                {isLoading ? 'Mencari...' : 'Cari Resep'}
              </button>
            </div>
          </div>

          {/* Panel Filter Lanjutan */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100 animate-fade-in">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium text-gray-600">
                  <span>Durasi Memasak</span>
                  <span className="text-green-700 font-bold">
                    {maxDuration >= 60 ? 'Semua Durasi (60+ mnt)' : `Maks. ${maxDuration} Menit`}
                  </span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="60"
                  step="5"
                  value={maxDuration}
                  onChange={(e) => setMaxDuration(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-700"
                />
                <div className="flex justify-between text-xs text-gray-400 px-1">
                  <span>15 mnt</span>
                  <span>35 mnt</span>
                  <span>60+ mnt</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium text-gray-600">
                  <span>Batas Energi / Kalori</span>
                  <span className="text-green-700 font-bold">Maks. {maxCalories} kkal</span>
                </div>
                <input
                  type="range"
                  min="250"
                  max="1000"
                  step="50"
                  value={maxCalories}
                  onChange={(e) => setMaxCalories(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-700"
                />
                <div className="flex justify-between text-xs text-gray-400 px-1">
                  <span>250 kkal</span>
                  <span>600 kkal</span>
                  <span>1000 kkal</span>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Indikator Loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-10 space-y-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 border-4 border-green-200 border-t-green-700 rounded-full animate-spin" />
          <p className="text-gray-500 font-medium text-sm">
            Mencocokkan bahan &ldquo;{submittedQuery}&rdquo; dengan koleksi resep...
          </p>
        </div>
      )}

      {/* Pesan Error Ramah Pengguna */}
      {!isLoading && errorMessage && (
        <div
          role="alert"
          className="text-center py-8 px-4 bg-red-50 rounded-2xl border border-red-100 text-red-700 text-sm font-medium"
        >
          {errorMessage}
        </div>
      )}

      {/* Hasil Pencarian */}
      {!isLoading && hasSearched && daftarResep.length > 0 && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between px-1">
            <p className="text-sm font-bold text-gray-700">
              Ditemukan <span className="text-green-700">{daftarResep.length} resep</span> untuk &ldquo;{submittedQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-gray-500 hover:text-red-600 transition cursor-pointer"
            >
              Tutup Hasil Pencarian
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {daftarResep.map((resep, index) => {
              const title = resep.title || resep.recipe_name || 'Resep Nusantara';
              const recipeId = resep.id ?? resep.recipe_id;
              const img = getRecipeImage(title, resep.image);
              const metrics = estimateRecipeMetrics(resep);
              const saved = isBookmarked(resep);
              const detailLink =
                recipeId !== undefined && recipeId !== null
                  ? `/resep?id=${encodeURIComponent(recipeId)}`
                  : `/resep?cari=${encodeURIComponent(title)}`;

              const ingredientsPreview = Array.isArray(resep.ingredients)
                ? resep.ingredients.join(', ')
                : resep.ingredients || resep.ingredients_list || '';

              return (
                <div
                  key={recipeId ?? `${title}-${index}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left flex flex-col justify-between group"
                >
                  <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                    <Link to={detailLink} state={{ recipe: resep }}>
                      <img
                        src={img}
                        alt={title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBookmark({ ...resep, image: img })}
                      aria-label={saved ? 'Hapus dari Daftar Saya' : 'Simpan ke Daftar Saya'}
                      className="absolute top-3 right-3 p-2 bg-white/95 backdrop-blur-md rounded-full shadow-sm hover:scale-110 transition cursor-pointer"
                    >
                      {saved ? (
                        <FaBookmark className="text-red-500 text-xs" />
                      ) : (
                        <FaRegBookmark className="text-gray-500 text-xs" />
                      )}
                    </button>
                  </div>

                  <div className="p-5 flex flex-col grow justify-between space-y-4">
                    <div className="space-y-2">
                      <Link to={detailLink} state={{ recipe: resep }}>
                        <h3 className="font-bold text-base text-gray-800 line-clamp-2 group-hover:text-green-700 transition">
                          {title}
                        </h3>
                      </Link>
                      {ingredientsPreview && (
                        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                          <strong className="text-green-700 font-semibold">Bahan:</strong>{' '}
                          {String(ingredientsPreview).replace(/^\s*\[|\]\s*$/g, '').replace(/['"]/g, '')}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-3 text-gray-500 font-semibold">
                        <span className="flex items-center gap-1">
                          <FaClock className="text-green-600/70" /> {metrics.time} mnt
                        </span>
                        <span className="flex items-center gap-1">
                          <FaFireAlt className="text-orange-400" /> {metrics.calories} kkal
                        </span>
                      </div>
                      <Link
                        to={detailLink}
                        state={{ recipe: resep }}
                        className="text-green-700 font-bold hover:text-green-800 hover:underline"
                      >
                        Lihat Detail &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tampilan Kosong HANYA setelah tombol Cari ditekan */}
      {!isLoading && hasSearched && !errorMessage && daftarResep.length === 0 && (
        <div className="text-center py-12 px-4 bg-white rounded-2xl border border-dashed border-gray-200 shadow-xs animate-fade-in">
          <p className="text-gray-700 font-bold text-base">
            Resep dengan bahan &ldquo;{submittedQuery}&rdquo; tidak ditemukan pada batas filter ini.
          </p>
          <p className="text-gray-400 text-xs mt-1.5">
            Coba longgarkan filter durasi/kalori atau gunakan kata kunci bahan tunggal (misal: &ldquo;telur&rdquo; atau &ldquo;ayam&rdquo;).
          </p>
        </div>
      )}
    </div>
  );
}
