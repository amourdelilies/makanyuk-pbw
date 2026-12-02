import { useState } from 'react';

const INGREDIENT_CATEGORIES = [
  'Ayam',
  'Sapi',
  'Kambing',
  'Ikan',
  'Udang',
  'Telur',
  'Tempe',
  'Tahu',
];

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function RecipeCriteriaForm({
  onSubmit,
  buttonText = 'Generate Menu Planner',
  mode,
}) {
  const [category, setCategory] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [cookTime, setCookTime] = useState('');
  const [day, setDay] = useState('Senin');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      category,
      ingredients,
      cookTime,
      day: day || 'Senin',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {mode === 'DAY' && (
        <div>
          <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
            Pilih Hari
          </label>
          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            required
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-green-700"
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
          Kategori Bahan Utama (Opsional)
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-green-700"
        >
          <option value="">Semua Kategori</option>
          {INGREDIENT_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
          Maksimum Waktu Memasak (Opsional)
        </label>
        <div className="relative">
          <input
            type="number"
            min="5"
            max="180"
            value={cookTime}
            onChange={(e) => setCookTime(e.target.value)}
            placeholder="Contoh: 30"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-20 text-sm focus:outline-none focus:border-green-700"
          />
          <span className="absolute right-4 top-3 text-xs font-semibold text-gray-400">
            menit
          </span>
        </div>
      </div>

      <div>
        <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
          Bahan yang Tersedia di Kulkas (Opsional)
        </label>
        <textarea
          rows={2}
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="Contoh: ayam, tomat, bawang"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm resize-none focus:outline-none focus:border-green-700"
        />
        <p className="text-xs text-gray-400 mt-1">
          Pisahkan beberapa bahan menggunakan tanda koma (,). Kosongkan semua kolom untuk rekomendasi acak.
        </p>
      </div>

      <button
        type="submit"
        className="w-full rounded-xl bg-green-700 hover:bg-green-800 py-3.5 text-white text-sm font-bold shadow-md transition cursor-pointer"
      >
        {buttonText}
      </button>
    </form>
  );
}
