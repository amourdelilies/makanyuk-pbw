import { Link } from 'react-router-dom';
import { FaBookmark, FaChevronRight, FaClock, FaFireAlt, FaRegBookmark } from 'react-icons/fa';
import { useApp } from '../../context/AppContext';

const TRENDING_RECIPES = [
  {
    id: 'trend-ayam-goreng',
    title: 'Ayam Goreng Lengkuas Gurih',
    searchKeyword: 'ayam goreng',
    desc: 'Gurih rempah lengkuas dan kriuk praktis untuk lauk keluarga sehari-hari.',
    time: 35,
    calories: 420,
    category: 'Ayam',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'trend-salad-ayam',
    title: 'Salad Sayur & Dada Ayam Panggang',
    searchKeyword: 'ayam',
    desc: 'Paduan dada ayam dan sayuran segar tinggi protein untuk menu sehat.',
    time: 15,
    calories: 280,
    category: 'Menu Sehat',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'trend-capcay-seafood',
    title: 'Capcay Kuah Udang Segar',
    searchKeyword: 'udang',
    desc: 'Campuran udang dan aneka sayuran renyah kaya serat yang menghangatkan.',
    time: 20,
    calories: 210,
    category: 'Seafood',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'trend-nasgor-mentega',
    title: 'Nasi Goreng Ayam Kampung',
    searchKeyword: 'nasi goreng',
    desc: 'Aroma bawang tumis gurih dengan suwiran ayam dan telur mata sapi.',
    time: 20,
    calories: 450,
    category: 'Aneka Nasi',
    image:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=500&auto=format&fit=crop',
  },
];

export default function TrendingRecipe() {
  const { isBookmarked, toggleBookmark } = useApp();

  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
            Sedang Tren
          </h2>
          <p className="text-sm text-gray-500">
            Inspirasi hidangan favorit yang paling sering dicari pengguna minggu ini
          </p>
        </div>
        <Link
          to="/resep"
          className="flex items-center gap-1.5 text-sm font-bold text-green-700 hover:text-green-800 transition group shrink-0"
        >
          <span>Lihat Semua</span>
          <FaChevronRight className="text-xs transform group-hover:translate-x-1 transition duration-200" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {TRENDING_RECIPES.map((recipe) => {
          const saved = isBookmarked(recipe.id);
          return (
            <div
              key={recipe.id}
              className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 relative"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                <Link to={`/resep?cari=${encodeURIComponent(recipe.searchKeyword)}`}>
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => toggleBookmark(recipe)}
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

              <Link
                to={`/resep?cari=${encodeURIComponent(recipe.searchKeyword)}`}
                className="p-5 flex flex-col grow justify-between space-y-3"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-gray-800 text-base group-hover:text-green-700 transition duration-200 line-clamp-1">
                    {recipe.title}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {recipe.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-gray-400 border-t border-gray-50 pt-3">
                  <span className="flex items-center gap-1">
                    <FaClock className="text-green-600/70" /> {recipe.time} mnt
                  </span>
                  <span className="flex items-center gap-1">
                    <FaFireAlt className="text-orange-400" /> {recipe.calories} kkal
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
