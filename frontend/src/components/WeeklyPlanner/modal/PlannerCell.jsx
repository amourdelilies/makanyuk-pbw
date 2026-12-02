import { Link } from 'react-router-dom';
import { FaPlus, FaTimes } from 'react-icons/fa';
import getRecipeImage, { FALLBACK_RECIPE_IMAGE } from '../../../utils/getRecipeImage';

export default function PlannerCell({ id, title, image, ingredients, onRemove }) {
  if (!title) {
    return (
      <div className="w-full h-64 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/40 flex flex-col items-center justify-center hover:bg-green-50/60 hover:border-green-400 transition group">
        <div className="w-10 h-10 rounded-full bg-white border border-gray-200 group-hover:border-green-500 group-hover:text-green-700 text-gray-400 flex items-center justify-center shadow-2xs transition">
          <FaPlus className="text-xs" />
        </div>
        <span className="mt-3 font-bold text-xs text-gray-600 group-hover:text-green-800">
          Tambah Menu
        </span>
        <span className="text-[11px] text-gray-400 mt-0.5 text-center px-2">
          Klik untuk pilih
        </span>
      </div>
    );
  }

  let ingredientCount = 0;
  if (ingredients) {
    if (Array.isArray(ingredients)) {
      ingredientCount = ingredients.length;
    } else {
      ingredientCount = String(ingredients)
        .replace('[', '')
        .replace(']', '')
        .split(',')
        .filter((item) => item.trim() !== '').length;
    }
  }

  const detailPath =
    id !== undefined && id !== null && String(id) !== ''
      ? `/resep?id=${encodeURIComponent(id)}`
      : `/resep?cari=${encodeURIComponent(title)}`;

  return (
    <div className="h-64 rounded-xl overflow-hidden bg-white border border-gray-200 hover:border-green-500 hover:shadow-md transition-all flex flex-col relative group">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove?.();
        }}
        title="Hapus menu dari jadwal"
        aria-label={`Hapus ${title} dari jadwal`}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-600 shadow-xs transition cursor-pointer"
      >
        <FaTimes className="text-[10px]" />
      </button>

      <div className="h-28 w-full bg-gray-100 shrink-0 overflow-hidden">
        <img
          src={getRecipeImage(title, image)}
          alt={title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
      </div>

      <div className="flex-1 p-3 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-xs text-gray-800 leading-snug line-clamp-2">
            {title}
          </h3>
          {ingredientCount > 0 && (
            <p className="mt-1.5 text-[11px] text-gray-400 font-semibold">
              {ingredientCount} bahan baku
            </p>
          )}
        </div>

        <Link
          to={detailPath}
          onClick={(e) => e.stopPropagation()}
          className="text-xs font-bold text-green-700 hover:text-green-800 hover:underline"
        >
          Lihat Resep &rarr;
        </Link>
      </div>
    </div>
  );
}
