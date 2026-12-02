import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  FaBookmark,
  FaCheckCircle,
  FaChevronLeft,
  FaClock,
  FaFilter,
  FaFireAlt,
  FaRegBookmark,
  FaRegHeart,
  FaSearch,
  FaShareAlt,
  FaStar,
  FaTimes,
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import {
  estimateRecipeMetrics,
  getIngredientCategory,
  getRecipeDetail,
  searchByIngredients,
} from '../../services/recipeApi';
import getRecipeImage, { FALLBACK_RECIPE_IMAGE } from '../../utils/getRecipeImage';
import { useApp } from '../../context/AppContext';

const INGREDIENT_CATEGORIES = [
  { id: 0, name: 'Semua' },
  { id: 1, name: 'Ayam' },
  { id: 2, name: 'Ikan' },
  { id: 3, name: 'Kambing' },
  { id: 4, name: 'Sapi' },
  { id: 5, name: 'Tahu' },
  { id: 6, name: 'Telur' },
  { id: 7, name: 'Tempe' },
  { id: 8, name: 'Udang' },
];

const INITIAL_REVIEWS = [
  {
    name: 'Siska Maharani',
    rating: 5,
    time: '2 hari yang lalu',
    comment:
      'Takaran bumbunya pas dan langkah-langkahnya mudah diikuti bahkan untuk pemula. Keluarga di rumah suka banget!',
  },
  {
    name: 'Budi Santoso',
    rating: 4,
    time: '5 hari yang lalu',
    comment:
      'Praktis untuk menu harian dari bahan yang ada di kulkas. Tips: tambahkan irisan cabai rawit kalau suka pedas.',
  },
];

function cleanListToken(token) {
  return String(token)
    .replace(/\\n/g, ' ')
    .replace(/\r?\n/g, ' ')
    .trim()
    .replace(/^\[+|\]+$/g, '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/^\d+[.)]\s*/, '')
    .trim();
}

function parseListField(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map(cleanListToken).filter(Boolean);
  }
  const str = String(raw).trim();
  if (!str) return [];

  // Tangani format Python list string dari dataset Kaggle: "['item 1', 'item 2']"
  if (str.startsWith('[') && str.endsWith(']')) {
    const inner = str.slice(1, -1);
    const parts = inner.split(/',\s*'|",\s*"|',\s*"|",\s*'/);
    if (parts.length > 1) {
      return parts.map(cleanListToken).filter(Boolean);
    }
  }

  if (str.includes('--')) {
    return str.split('--').map(cleanListToken).filter(Boolean);
  }

  if (str.includes('\n')) {
    return str.split('\n').map(cleanListToken).filter(Boolean);
  }

  return str.split(',').map(cleanListToken).filter(Boolean);
}

export default function Recipes() {
  const { user, bookmarks, isBookmarked, toggleBookmark, recordDetailView } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const queryKeyword = searchParams.get('cari') || '';
  const queryRecipeId = searchParams.get('id') || '';
  const queryTitleHint = searchParams.get('judul') || '';
  const fetchedDetailIdRef = useRef(null);

  const [activeCategoryId, setActiveCategoryId] = useState(0);
  const [searchInput, setSearchInput] = useState(queryKeyword);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [detailLoading, setDetailLoading] = useState(Boolean(queryRecipeId));
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  // Fetch daftar resep berdasarkan pencarian atau kategori bahan
  useEffect(() => {
    let cancelled = false;

    const loadList = async () => {
      try {
        const resJson = queryKeyword
          ? await searchByIngredients(queryKeyword, 18)
          : await getIngredientCategory(activeCategoryId, 15);

        if (cancelled) return;
        const results = Array.isArray(resJson) ? resJson : resJson?.results || [];
        setRecipes(results);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat daftar resep. Periksa koneksi internet Anda.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadList();
    return () => {
      cancelled = true;
    };
  }, [activeCategoryId, queryKeyword]);

  const openDetailById = useCallback(
    async (recipeId, fallbackCard = null) => {
      setDetailLoading(true);
      try {
        const resJson = await getRecipeDetail(recipeId);
        if (resJson?.status && resJson.status !== 'success') {
          throw new Error(resJson.message || 'Detail tidak tersedia');
        }
        const rawData = resJson?.data || resJson?.results || resJson || {};
        const detailData = Array.isArray(rawData) ? rawData[0] || {} : rawData;
        const mergedTitle =
          detailData.title ||
          detailData.recipe_name ||
          fallbackCard?.title ||
          fallbackCard?.recipe_name ||
          'Detail Resep';
        const metrics = estimateRecipeMetrics({ ...fallbackCard, ...detailData });

        const enriched = {
          ...fallbackCard,
          ...detailData,
          id: detailData.id ?? detailData.recipe_id ?? recipeId,
          title: mergedTitle,
          ingredients: detailData.ingredients || fallbackCard?.ingredients || '',
          steps: detailData.steps || fallbackCard?.steps || '',
          image: getRecipeImage(mergedTitle, detailData.image || fallbackCard?.image),
          estimated_time: metrics.time,
          estimatedCalories: metrics.calories,
          rating: metrics.rating,
        };

        setSelectedRecipe({ ...enriched, fromUrl: true });
        recordDetailView(enriched.id || mergedTitle);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        let resolvedFallback = fallbackCard;
        if (!resolvedFallback && queryTitleHint) {
          try {
            const byTitle = await searchByIngredients(queryTitleHint, 3);
            resolvedFallback = byTitle?.results?.[0] || null;
          } catch {
            resolvedFallback = null;
          }
        }
        if (resolvedFallback) {
          const mergedTitle =
            resolvedFallback.title || resolvedFallback.recipe_name || 'Detail Resep';
          const metrics = estimateRecipeMetrics(resolvedFallback);
          setSelectedRecipe({
            ...resolvedFallback,
            id: recipeId,
            title: mergedTitle,
            image: getRecipeImage(mergedTitle, resolvedFallback.image),
            estimated_time: metrics.time,
            estimatedCalories: metrics.calories,
            rating: metrics.rating,
            fromUrl: true,
          });
          recordDetailView(recipeId || mergedTitle);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          Swal.fire({
            title: 'Resep Tidak Dapat Dimuat',
            text: 'Detail resep sedang tidak tersedia saat ini. Silakan pilih resep lainnya.',
            icon: 'warning',
            confirmButtonColor: '#15803d',
          });
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.delete('id');
            return next;
          });
        }
      } finally {
        setDetailLoading(false);
      }
    },
    [queryTitleHint, recordDetailView, setSearchParams]
  );

  // Buka detail otomatis jika URL memiliki parameter ?id=
  useEffect(() => {
    if (!queryRecipeId) {
      fetchedDetailIdRef.current = null;
      return undefined;
    }
    if (String(fetchedDetailIdRef.current) === String(queryRecipeId)) {
      return undefined;
    }

    const stateRecipe = location.state?.recipe;
    const listMatch = recipes.find(
      (r) => String(r.id ?? r.recipe_id) === String(queryRecipeId)
    );
    const bookmarkMatch = bookmarks.find((b) => String(b.id) === String(queryRecipeId));
    const fallbackCandidate = stateRecipe || listMatch || bookmarkMatch || null;

    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      fetchedDetailIdRef.current = String(queryRecipeId);
      openDetailById(queryRecipeId, fallbackCandidate);
    });
    return () => {
      cancelled = true;
    };
  }, [queryRecipeId, location.state, recipes, bookmarks, openDetailById]);

  const activeDetailRecipe =
    selectedRecipe && (!selectedRecipe.fromUrl || Boolean(queryRecipeId))
      ? selectedRecipe
      : null;

  const handleCategoryChange = (catId) => {
    setLoading(true);
    setError(null);
    setActiveCategoryId(catId);
    setSearchInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = searchInput.trim();
    setLoading(true);
    setError(null);
    if (cleaned) {
      setSearchParams({ cari: cleaned });
    } else {
      setSearchParams({});
    }
  };

  const handleCardOpen = (recipe) => {
    const recipeId = recipe.id ?? recipe.recipe_id;
    const recipeTitle = recipe.title || recipe.recipe_name || '';
    if (recipeId !== undefined && recipeId !== null) {
      fetchedDetailIdRef.current = null;
      const next = new URLSearchParams(searchParams);
      next.set('id', String(recipeId));
      if (recipeTitle) next.set('judul', recipeTitle);
      setSearchParams(next, { state: { recipe } });
    } else {
      const title = recipe.title || recipe.recipe_name || 'Resep Pilihan';
      const metrics = estimateRecipeMetrics(recipe);
      setSelectedRecipe({
        ...recipe,
        id: title,
        title,
        image: getRecipeImage(title, recipe.image),
        estimated_time: metrics.time,
        estimatedCalories: metrics.calories,
        rating: metrics.rating,
        fromUrl: false,
      });
      recordDetailView(title);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToList = () => {
    fetchedDetailIdRef.current = null;
    setSelectedRecipe(null);
    const next = new URLSearchParams(searchParams);
    next.delete('id');
    next.delete('judul');
    setSearchParams(next);
  };

  const handleShareRecipe = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      Swal.fire({
        title: 'Tautan Disalin!',
        text: 'Link resep berhasil disalin ke papan klip untuk dibagikan.',
        icon: 'success',
        confirmButtonColor: '#15803d',
        timer: 1600,
      });
    } catch {
      Swal.fire({
        title: 'Bagikan Resep',
        text: window.location.href,
        icon: 'info',
        confirmButtonColor: '#15803d',
      });
    }
  };

  const handleAddReview = async () => {
    const { value: comment } = await Swal.fire({
      title: 'Tulis Ulasan Resep',
      input: 'textarea',
      inputPlaceholder: 'Ceritakan pengalamanmu memasak resep ini...',
      showCancelButton: true,
      confirmButtonText: 'Kirim Ulasan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#15803d',
      inputValidator: (val) => {
        if (!val || val.trim().length < 5) {
          return 'Ulasan minimal terdiri dari 5 karakter.';
        }
        return null;
      },
    });

    if (comment) {
      setReviews((prev) => [
        {
          name: user?.name || 'Sobat MakanYuk',
          rating: 5,
          time: 'Baru saja',
          comment: comment.trim(),
        },
        ...prev,
      ]);
      Swal.fire({
        title: 'Terima Kasih!',
        text: 'Ulasanmu telah ditambahkan.',
        icon: 'success',
        confirmButtonColor: '#15803d',
        timer: 1400,
      });
    }
  };

  if (detailLoading) {
    return (
      <div className="text-center py-36 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-100 border-t-green-700" />
        <p className="text-gray-500 text-sm mt-4 font-semibold">
          Menyiapkan takaran bumbu &amp; langkah memasak...
        </p>
      </div>
    );
  }

  // ==================== TAMPILAN LIST RESEP ====================
  if (!activeDetailRecipe) {
    const activeCategoryName =
      INGREDIENT_CATEGORIES.find((c) => c.id === activeCategoryId)?.name || 'Semua';

    return (
      <div className="space-y-8 min-h-[70vh] py-4 animate-fade-in">
        {/* Header & Kotak Pencarian Cepat */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-gray-100 pb-5">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">
              Jelajahi Resep Nusantara
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Temukan panduan memasak lengkap berdasarkan bahan baku utama pilihanmu.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full lg:w-96">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3.5 top-3.5 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari bahan / nama masakan..."
                className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-8 text-xs sm:text-sm outline-none focus:border-green-700 transition"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    if (queryKeyword) {
                      setLoading(true);
                      setSearchParams({});
                    }
                  }}
                  aria-label="Hapus kata kunci"
                  className="absolute right-2.5 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="bg-green-700 hover:bg-green-800 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              Cari
            </button>
          </form>
        </div>

        {/* Info Pencarian atau Filter Kategori Bahan */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            {INGREDIENT_CATEGORIES.map((cat) => {
              const isSelected = !queryKeyword && activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-green-700 text-white shadow-md shadow-green-700/20'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 bg-green-50 text-green-800 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-green-100">
            <FaFilter className="text-[10px]" />
            <span>
              {queryKeyword
                ? `Hasil "${queryKeyword}" (${recipes.length})`
                : `Bahan: ${activeCategoryName} (${recipes.length})`}
            </span>
          </div>
        </div>

        {/* Konten Grid Resep */}
        {loading ? (
          <div className="text-center py-24 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-11 w-11 border-4 border-gray-100 border-t-green-700" />
            <p className="text-gray-400 text-xs sm:text-sm mt-4 font-medium">
              Memuat hidangan pilihan...
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-14 bg-red-50 rounded-2xl border border-red-100 text-red-700 text-sm max-w-xl mx-auto px-6 space-y-3">
            <p className="font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => handleCategoryChange(activeCategoryId)}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        ) : recipes.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe, index) => {
              const recipeId = recipe.id ?? recipe.recipe_id ?? index;
              const titleText = recipe.title || recipe.recipe_name || 'Hidangan Nusantara';
              const currentImage = getRecipeImage(titleText, recipe.image);
              const metrics = estimateRecipeMetrics(recipe);
              const saved = isBookmarked(recipe);

              return (
                <div
                  key={recipeId}
                  className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden relative"
                >
                  <div
                    onClick={() => handleCardOpen(recipe)}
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
                      {recipe.category || activeCategoryName}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark({ ...recipe, image: currentImage });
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
                        onClick={() => handleCardOpen(recipe)}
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
                        onClick={() => handleCardOpen(recipe)}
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
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 space-y-3">
            <p className="text-gray-600 font-semibold text-sm">
              Tidak ada resep masakan yang ditemukan.
            </p>
            {queryKeyword && (
              <button
                type="button"
                onClick={() => handleCategoryChange(0)}
                className="text-green-700 text-xs font-bold hover:underline cursor-pointer"
              >
                Tampilkan Semua Resep
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // ==================== TAMPILAN DETAIL RESEP ====================
  const titleText = selectedRecipe.title || selectedRecipe.recipe_name || 'Detail Resep';
  const durationText = selectedRecipe.estimated_time || 30;
  const caloriesText = selectedRecipe.estimatedCalories || 320;
  const categoryText = selectedRecipe.category || 'Nusantara';
  const ratingText = selectedRecipe.rating || '4.8';
  const saved = isBookmarked(selectedRecipe);

  const ingredientList = parseListField(selectedRecipe.ingredients);
  const stepList = parseListField(selectedRecipe.steps);

  return (
    <div className="pb-12 animate-fade-in space-y-8">
      <div>
        <button
          type="button"
          onClick={handleBackToList}
          className="inline-flex items-center gap-2 bg-white shadow-sm border border-gray-200 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-gray-700 hover:text-green-700 hover:border-green-200 transition cursor-pointer"
        >
          <FaChevronLeft className="text-xs" />
          <span>Kembali ke Daftar Resep</span>
        </button>
      </div>

      <div className="relative w-full h-[38vh] sm:h-[52vh] bg-gray-950 overflow-hidden rounded-3xl shadow-lg">
        <img
          src={selectedRecipe.image || FALLBACK_RECIPE_IMAGE}
          alt={titleText}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
          }}
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 max-w-5xl mx-auto px-6 pb-8 sm:pb-10 space-y-3 text-white">
          <span className="bg-green-600 text-white text-[10px] sm:text-xs font-black tracking-wider uppercase px-3 py-1 rounded-full inline-block">
            {categoryText}
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight drop-shadow-lg leading-tight max-w-4xl">
            {titleText}
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center justify-around sm:justify-start gap-6 sm:gap-8 text-xs sm:text-sm font-bold text-gray-600 divide-x divide-gray-100">
            <div className="flex flex-col items-center gap-1">
              <span className="text-gray-400 font-semibold text-[10px] sm:text-xs uppercase flex items-center gap-1">
                <FaClock className="text-green-600" /> Estimasi Waktu
              </span>
              <span className="text-gray-900 text-base sm:text-lg font-black">
                {durationText} <span className="text-xs text-gray-400 font-bold">mnt</span>
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 pl-6 sm:pl-8">
              <span className="text-gray-400 font-semibold text-[10px] sm:text-xs uppercase flex items-center gap-1">
                <FaFireAlt className="text-orange-500" /> Estimasi Energi
              </span>
              <span className="text-gray-900 text-base sm:text-lg font-black">
                {caloriesText} <span className="text-xs text-gray-400 font-bold">kkal</span>
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 pl-6 sm:pl-8">
              <span className="text-gray-400 font-semibold text-[10px] sm:text-xs uppercase">
                Rating
              </span>
              <span className="text-amber-600 bg-amber-50 border border-amber-100 px-3 py-0.5 rounded-full text-xs font-extrabold">
                &#9733; {ratingText}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggleBookmark(selectedRecipe)}
              className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-extrabold text-xs sm:text-sm px-6 py-3 rounded-xl transition shadow-md grow sm:grow-0 cursor-pointer"
            >
              {saved ? <FaBookmark /> : <FaRegHeart />}
              <span>{saved ? 'Tersimpan di Daftar Saya' : 'Simpan ke Daftar Saya'}</span>
            </button>
            <button
              type="button"
              onClick={handleShareRecipe}
              title="Salin Tautan Resep"
              aria-label="Salin tautan resep untuk dibagikan"
              className="p-3.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-gray-600 transition cursor-pointer"
            >
              <FaShareAlt className="text-sm" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bahan-bahan */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-black text-gray-900 text-lg border-b border-gray-100 pb-3 flex items-center gap-2">
              <FaCheckCircle className="text-green-700 text-base" />
              <span>Bahan-bahan ({ingredientList.length})</span>
            </h2>
            <p className="text-[11px] text-gray-400">
              Centang bahan yang sudah kamu siapkan di meja dapur:
            </p>
            <ul className="space-y-1">
              {ingredientList.length > 0 ? (
                ingredientList.map((ing, i) => (
                  <li key={i}>
                    <label className="flex items-start gap-3 text-xs sm:text-sm text-gray-700 font-medium leading-relaxed py-2 px-2.5 rounded-xl hover:bg-green-50/50 cursor-pointer transition">
                      <input
                        type="checkbox"
                        className="mt-1 rounded text-green-700 focus:ring-green-600 cursor-pointer h-4 w-4 border-gray-300 shrink-0"
                      />
                      <span className="flex-1">{ing}</span>
                    </label>
                  </li>
                ))
              ) : (
                <p className="text-gray-400 text-xs italic">Rincian bahan tidak tersedia.</p>
              )}
            </ul>
          </div>
        </div>

        {/* Langkah Memasak */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-black text-gray-900 text-lg">
                Langkah Memasak ({stepList.length} Tahap)
              </h2>
              <p className="text-gray-400 text-xs mt-0.5">
                Ikuti tahapan berikut secara berurutan agar hasil masakan maksimal.
              </p>
            </div>
            <div className="space-y-4 pt-1">
              {stepList.length > 0 ? (
                stepList.map((step, i) => (
                  <div
                    key={i}
                    className="border border-gray-100 rounded-2xl p-5 relative overflow-hidden bg-white hover:border-green-700/30 transition"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-600/70" />
                    <div className="flex items-center gap-3 mb-2">
                      <span className="flex items-center justify-center bg-green-50 text-green-800 font-black h-7 w-7 rounded-full text-xs">
                        {i + 1}
                      </span>
                      <h3 className="font-black text-gray-800 text-xs sm:text-sm">
                        Tahap {i + 1}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                      {step}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-xs italic">Langkah pembuatan tidak tersedia.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Ulasan Komunitas */}
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="font-black text-gray-900 text-lg">Ulasan Komunitas</h2>
            <button
              type="button"
              onClick={handleAddReview}
              className="text-green-700 text-xs sm:text-sm font-bold hover:text-green-800 hover:underline transition cursor-pointer"
            >
              + Bagikan Ulasanmu
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {reviews.map((rev, i) => (
              <div
                key={i}
                className="bg-gray-50/70 border border-gray-100 p-4 rounded-2xl flex gap-4"
              >
                <div className="h-10 w-10 rounded-full bg-green-700 text-white font-black text-xs flex items-center justify-center shrink-0">
                  {rev.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="space-y-1.5 grow">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-gray-800 text-xs sm:text-sm">{rev.name}</h4>
                    <span className="text-[10px] font-semibold text-gray-400">{rev.time}</span>
                  </div>
                  <div className="flex gap-0.5 text-amber-400 text-[10px]">
                    {[...Array(5)].map((_, idx) => (
                      <FaStar
                        key={idx}
                        className={idx < rev.rating ? 'text-amber-400' : 'text-gray-200'}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
