import { useState } from 'react';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

const FAQS = [
  {
    id: 1,
    q: 'Bagaimana cara kerja fitur pencarian bahan baku kulkas?',
    a: 'Cukup ketik bahan mentah yang Anda miliki di kolom pencarian (misal: "telur, tomat" atau "ayam"). Sistem kami akan mencocokkan kombinasi bahan tersebut dengan koleksi resep masakan Indonesia beserta filter durasi dan batas kalori.',
  },
  {
    id: 2,
    q: 'Apakah fitur Menu Planner dan Daftar Saya berbayar?',
    a: 'Tidak! Seluruh fitur penyusunan Weekly Meal Planner 7 hari, penyimpanan resep favorit ke Daftar Saya, hingga pengumpulan Bintang Achievement dapat digunakan secara gratis sepenuhnya.',
  },
  {
    id: 3,
    q: 'Bagaimana estimasi waktu memasak dan kalori dihitung?',
    a: 'Estimasi durasi memasak dan nilai energi (kkal) disajikan sebagai panduan rata-rata per porsi berdasarkan teknik pengolahan dan komposisi bahan masakan rumahan nusantara.',
  },
];

export default function Faq() {
  const [openId, setOpenId] = useState(null);

  return (
    <section className="space-y-12 max-w-4xl mx-auto py-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
          Pertanyaan Umum
        </h2>
        <p className="text-sm text-gray-500">
          Masih bingung seputar platform kami? Temukan jawaban ringkasnya di bawah ini.
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className="bg-white border border-gray-100 rounded-2xl overflow-hidden transition duration-300 shadow-sm"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-bold text-gray-800 text-sm md:text-base hover:bg-gray-50 transition cursor-pointer"
              >
                <span>{faq.q}</span>
                {isOpen ? (
                  <FaChevronUp className="text-green-700 text-xs shrink-0" />
                ) : (
                  <FaChevronDown className="text-gray-400 text-xs shrink-0" />
                )}
              </button>
              <div
                className={`transition-all duration-300 overflow-hidden ${
                  isOpen ? 'max-h-48 opacity-100 border-t border-gray-50' : 'max-h-0 opacity-0'
                }`}
              >
                <p className="p-6 text-sm text-gray-500 leading-relaxed bg-gray-50/30">{faq.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
