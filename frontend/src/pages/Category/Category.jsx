import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FaBookmark,
  FaClock,
  FaFilter,
  FaFireAlt,
  FaRegBookmark,
  FaStar,
} from 'react-icons/fa';
import { estimateRecipeMetrics, getFoodCategory } from '../../services/recipeApi';
import getRecipeImage, { FALLBACK_RECIPE_IMAGE } from '../../utils/getRecipeImage';
import { useApp } from '../../context/AppContext';

const FOOD_CATEGORIES = [
  { id: 101, name: 'Sarapan' },
  { id: 102, name: 'Menu Sehat' },
  { id: 103, name: 'Aneka Nasi' },
  { id: 104, name: 'Mie / Bakmi' },
  { id: 105, name: 'Cepat Saji' },
  { id: 106, name: 'Seafood' },
];

export default function FoodCategories() {
  const { isBookmarked, toggleBookmark } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const tabParam = Number(searchParams.get('tab'));
  const validTab = FOOD_CATEGORIES.some((c) => c.id === tabParam) ? tabParam : 101;

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getFoodCategory(validTab, 12)
      .then((resJson) => {
        if (cancelled) return;
        const list = Array.isArray(resJson) ? resJson : resJson?.results || [];
        setRecipes(list);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat kategori hidangan.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [validTab]);

  const handleSelectTab = (id) => {
    if (id === validTab) return;
    setLoading(true);
    setError(null);
    setSearchParams({ tab: String(id) });
  };

  const handleOpenDetail = (recipe) => {
    const recipeId = recipe.id ?? recipe.recipe_id;
    if (recipeId !== undefined && recipeId !== null) {
      navigate(`/resep?id=${encodeURIComponent(recipeId)}`, { state: { recipe } });
    } else {
      navigate(`/resep?cari=${encodeURIComponent(recipe.title || recipe.recipe_name || '')}`, {
        state: { recipe },
      });
    }
  };

  const activeCategoryName =
    FOOD_CATEGORIES.find((c) => c.id === validTab)?.name || 'Kategori';

  return (
    <div className="space-y-8 min-h-[70vh] py-4 animate-fade-in">
      {/* Header Seksi */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">
            Kategori Hidangan
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Temukan inspirasi masak berdasarkan jenis sajian meja makanmu.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-green-50 text-green-800 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border border-green-100 self-start sm:self-auto">
          <FaFilter className="text-[10px]" />
          <span>
            {activeCategoryName} ({recipes.length} Menu)
          </span>
        </div>
      </div>

      {/* Tombol Tab Kategori */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        {FOOD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectTab(cat.id)}
            className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
              validTab === cat.id
                ? 'bg-green-700 text-white shadow-md shadow-green-700/20'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid Konten */}
      {loading ? (
        <div className="text-center py-24 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-11 w-11 border-4 border-gray-100 border-t-green-700" />
          <p className="text-gray-400 text-xs sm:text-sm mt-4 font-medium">
            Menyiapkan hidangan kategori {activeCategoryName}...
          </p>
        </div>
      ) : error ? (
        <div className="text-center py-14 bg-red-50 rounded-2xl border border-red-100 text-red-700 text-sm max-w-xl mx-auto px-4 space-y-3">
          <p className="font-semibold">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setSearchParams({ tab: String(validTab) });
            }}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      ) : recipes.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe, index) => {
            const recipeId = recipe.id ?? recipe.recipe_id ?? index;
            const titleText = recipe.title || recipe.recipe_name || 'Judul Hidangan';
            const currentImage = getRecipeImage(titleText, recipe.image);
            const metrics = estimateRecipeMetrics(recipe);
            const saved = isBookmarked(recipe);

            return (
              <div
                key={recipeId}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden relative"
              >
                <div
                  onClick={() => handleOpenDetail(recipe)}
                  className="relative aspect-[16/10] overflow-hidden bg-gray-100 cursor-pointer"
                >
                  <img
                    src={currentImage}
                    alt={titleText}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
                    }}
                    className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-green-800 text-[10px] font-extrabold px-3 py-1 rounded-full shadow-xs">
                    {activeCategoryName}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark({
                        ...recipe,
                        category: activeCategoryName,
                        image: currentImage,
                      });
                    }}
                    aria-label={saved ? 'Hapus dari Daftar Saya' : 'Simpan ke Daftar Saya'}
                    className="absolute top-3 right-3 p-2 bg-white/95 backdrop-blur-md rounded-full shadow-sm hover:scale-110 transition cursor-pointer"
                  >
                    {saved ? (
                      <FaBookmark className="text-red-500 text-xs sm:text-sm" />
                    ) : (
                      <FaRegBookmark className="text-gray-500 text-xs sm:text-sm" />
                    )}
                  </button>
                </div>

                <div className="p-5 flex flex-col grow justify-between space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                      <FaStar /> <span className="text-gray-700">{metrics.rating}</span>
                    </div>
                    <h2
                      onClick={() => handleOpenDetail(recipe)}
                      className="font-extrabold text-gray-800 text-base sm:text-lg group-hover:text-green-700 transition line-clamp-2 leading-snug cursor-pointer"
                    >
                      {titleText}
                    </h2>
                  </div>
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-5 text-xs font-bold text-gray-500 border-t border-gray-50 pt-3">
                      <span className="flex items-center gap-1.5">
                        <FaClock className="text-green-600/70" /> {metrics.time} mnt
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FaFireAlt className="text-orange-400" /> {metrics.calories} kkal
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(recipe)}
                      className="w-full bg-green-700 hover:bg-green-800 text-white text-xs sm:text-sm font-bold py-3 rounded-xl transition shadow-sm cursor-pointer"
                    >
                      Lihat Resep
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-500 text-sm">
            Tidak ada resep masakan di kategori hidangan ini.
          </p>
        </div>
      )}
    </div>
  );
}
