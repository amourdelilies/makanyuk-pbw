import { Link } from 'react-router-dom';

const CATEGORIES = [
  {
    id: 101,
    name: 'Sarapan Pagi',
    image:
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 102,
    name: 'Menu Diet Sehat',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 103,
    name: 'Aneka Nasi',
    image:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 106,
    name: 'Hidangan Seafood',
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=500&auto=format&fit=crop',
  },
];

export default function CategorySection() {
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
            Jelajahi Kategori
          </h2>
          <p className="text-sm text-gray-500">
            Temukan inspirasi menu masakan lezat sesuai selera dan kebutuhan harianmu
          </p>
        </div>
        <Link
          to="/kategori"
          className="text-sm font-bold text-green-700 hover:text-green-800 transition shrink-0"
        >
          Semua Kategori &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            to={`/kategori?tab=${cat.id}`}
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-gray-900 shadow-sm hover:shadow-lg transition-all duration-300 block"
          >
            <img
              src={cat.image}
              alt={cat.name}
              loading="lazy"
              className="h-full w-full object-cover object-center opacity-75 transition duration-500 group-hover:scale-110 group-hover:opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <h3 className="text-center text-sm md:text-base font-bold text-white tracking-wide uppercase drop-shadow-md transition duration-300 group-hover:text-green-300">
                {cat.name}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
