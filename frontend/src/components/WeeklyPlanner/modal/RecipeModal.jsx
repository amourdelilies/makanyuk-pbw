import { useState } from 'react';
import { FaSearch, FaTimes } from 'react-icons/fa';
import RecipeCriteriaForm from '../common/RecipeCriteriaForm';
import getRecipeImage, { FALLBACK_RECIPE_IMAGE } from '../../../utils/getRecipeImage';
import {
  filterRecipe,
  getRecommendation,
  searchByIngredients,
} from '../../../services/recipeApi';

export default function RecipeModal({
  isOpen,
  onClose,
  selectedDay,
  selectedMeal,
  onSave,
}) {
  const [mode, setMode] = useState('manual');
  const [keyword, setKeyword] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setMode('manual');
    setKeyword('');
    setRecipes([]);
    setSelectedRecipe(null);
    setLoading(false);
    setError('');
    onClose();
  };

  const handleManualSearch = async (e) => {
    e?.preventDefault();
    if (!keyword.trim()) return;

    try {
      setLoading(true);
      setError('');
      const data = await searchByIngredients(keyword.trim(), 15);
      setRecipes(data?.results ?? []);
    } catch (err) {
      setError(err.message || 'Gagal mencari resep.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecommendation = async (criteria) => {
    try {
      setLoading(true);
      setError('');
      let data;

      if (criteria.ingredients && criteria.ingredients.trim() !== '') {
        data = await searchByIngredients(criteria.ingredients, 15);
      } else if (criteria.category || criteria.cookTime) {
        data = await filterRecipe({
          category: criteria.category,
          cookTime: criteria.cookTime,
          limit: 15,
        });
      } else {
        data = await getRecommendation(15);
      }

      setRecipes(data?.results || []);
    } catch {
      setError('Gagal mengambil rekomendasi resep.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!selectedRecipe) return;
    onSave(selectedRecipe);
    resetAndClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-green-700">Pilih Menu Masakan</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Jadwal: <strong>{selectedDay}</strong> &bull; <strong>{selectedMeal}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup modal pilih menu"
            className="text-gray-400 hover:text-red-500 p-2 rounded-xl hover:bg-gray-50 transition cursor-pointer"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Tab Mode */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-2.5 bg-gray-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setMode('manual');
                setRecipes([]);
                setSelectedRecipe(null);
              }}
              className={`rounded-xl py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                mode === 'manual' ? 'bg-white text-green-700 shadow-xs' : 'text-gray-600'
              }`}
            >
              Cari Bahan / Judul
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('recommendation');
                setRecipes([]);
                setSelectedRecipe(null);
              }}
              className={`rounded-xl py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                mode === 'recommendation' ? 'bg-white text-green-700 shadow-xs' : 'text-gray-600'
              }`}
            >
              Rekomendasi Kriteria
            </button>
          </div>
        </div>

        {/* Konten */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {mode === 'manual' ? (
            <form onSubmit={handleManualSearch} className="space-y-3">
              <div className="flex gap-2.5">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Contoh: ayam, telur, tahu..."
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-green-700 outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !keyword.trim()}
                  aria-label="Cari resep"
                  className="bg-green-700 hover:bg-green-800 disabled:bg-gray-300 text-white rounded-xl px-5 font-bold text-sm flex items-center gap-2 transition cursor-pointer"
                >
                  <FaSearch />
                  <span className="hidden sm:inline">Cari</span>
                </button>
              </div>
              <p className="text-xs text-gray-400">
                Pisahkan beberapa bahan dengan tanda koma (,).
              </p>
            </form>
          ) : (
            <RecipeCriteriaForm
              mode="FULL_WEEK"
              buttonText="Tampilkan Rekomendasi"
              onSubmit={handleRecommendation}
            />
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-10 space-y-2">
              <div className="animate-spin rounded-full h-9 w-9 border-4 border-green-200 border-t-green-700" />
              <p className="text-xs text-gray-400 font-medium">Mencari resep...</p>
            </div>
          )}

          {!loading && error && (
            <div className="text-center text-red-600 bg-red-50 rounded-xl py-4 px-3 text-xs font-semibold">
              {error}
            </div>
          )}

          {!loading && recipes.length > 0 && (
            <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
              {recipes.map((recipe, index) => {
                const title = recipe.title || recipe.recipe_name || 'Resep Pilihan';
                const isSelected = selectedRecipe === recipe || selectedRecipe?.title === title;
                const img = getRecipeImage(title, recipe.image);

                return (
                  <div
                    key={recipe.id ?? `${title}-${index}`}
                    onClick={() => setSelectedRecipe(recipe)}
                    className={`border rounded-2xl p-3 cursor-pointer transition flex gap-3.5 items-center ${
                      isSelected
                        ? 'border-green-600 bg-green-50/70'
                        : 'border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <img
                      src={img}
                      alt={title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
                      }}
                      className="w-20 h-16 rounded-xl object-cover shrink-0 bg-gray-100"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-gray-800 truncate">{title}</h3>
                      {recipe.category && (
                        <p className="text-xs text-gray-500 mt-0.5">{recipe.category}</p>
                      )}
                    </div>
                    {isSelected && (
                      <span className="text-xs font-extrabold text-green-700 bg-green-100 px-2.5 py-1 rounded-full shrink-0">
                        Dipilih
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {!loading && recipes.length === 0 && !error && (
            <div className="text-center py-10 text-gray-400 text-xs sm:text-sm">
              Ketik bahan masakan di atas lalu klik <strong>Cari</strong> untuk memilih resep.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4 flex flex-col sm:flex-row gap-3 justify-between sm:items-center bg-gray-50/50">
          <div className="min-w-0">
            {selectedRecipe ? (
              <p className="text-xs text-gray-600 truncate">
                Dipilih:{' '}
                <strong className="text-green-700">
                  {selectedRecipe.title || selectedRecipe.recipe_name}
                </strong>
              </p>
            ) : (
              <p className="text-xs text-gray-400">Belum ada resep yang dipilih</p>
            )}
          </div>

          <div className="flex gap-2.5 justify-end">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-bold text-gray-600 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!selectedRecipe}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition bg-green-700 hover:bg-green-800 text-white disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer"
            >
              Simpan ke Jadwal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
