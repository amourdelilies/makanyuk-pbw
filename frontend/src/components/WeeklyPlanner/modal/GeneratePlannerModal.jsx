import { useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import RecipeCriteriaForm from '../common/RecipeCriteriaForm';

const MODES = [
  {
    id: 'FULL_WEEK',
    title: 'Satu Minggu Penuh',
    description: 'Susun otomatis menu Senin–Minggu (Sarapan, Makan Siang, Makan Malam).',
  },
  {
    id: 'BREAKFAST',
    title: 'Khusus Sarapan',
    description: 'Susun menu sarapan praktis untuk 7 hari ke depan.',
  },
  {
    id: 'LUNCH',
    title: 'Khusus Makan Siang',
    description: 'Susun menu makan siang bergizi untuk 7 hari ke depan.',
  },
  {
    id: 'DINNER',
    title: 'Khusus Makan Malam',
    description: 'Susun menu makan malam hangat untuk 7 hari ke depan.',
  },
  {
    id: 'DAY',
    title: 'Satu Hari Tertentu',
    description: 'Susun 3 waktu makan penuh pada satu hari pilihanmu.',
  },
];

export default function GeneratePlannerModal({ isOpen, onClose, onGenerate }) {
  const [mode, setMode] = useState(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setMode(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-center items-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-fade-in">
        <div className="flex justify-between items-center border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-green-700">
              Generate Jadwal Otomatis
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Pilih cakupan waktu jadwal yang ingin disusun otomatis.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup jendela generate jadwal"
            className="text-gray-400 hover:text-red-500 p-2 rounded-xl hover:bg-gray-50 transition cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!mode ? (
            <div className="space-y-3">
              {MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className="w-full text-left border border-gray-200 rounded-2xl p-4 hover:border-green-600 hover:bg-green-50/50 transition cursor-pointer"
                >
                  <h3 className="font-bold text-base text-gray-800">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">{item.description}</p>
                </button>
              ))}
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setMode(null)}
                className="text-green-700 text-sm font-bold mb-5 hover:underline cursor-pointer"
              >
                &larr; Ganti Mode Jadwal
              </button>

              <RecipeCriteriaForm
                mode={mode}
                buttonText="Susun Jadwal Sekarang"
                onSubmit={(criteria) => {
                  onGenerate({ mode, criteria });
                  handleClose();
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
