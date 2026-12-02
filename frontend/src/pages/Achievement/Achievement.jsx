import { useState } from 'react';
import { useAchievement } from '../../hooks/useAchievement';
import AchievementCard from '../../components/AchievementCard';
import {
  FaChartLine,
  FaChevronDown,
  FaChevronUp,
  FaLock,
  FaLockOpen,
  FaPlus,
  FaRotateLeft,
  FaTrophy,
} from 'react-icons/fa6';

export default function Achievement() {
  const { achievements, stats, updateProgress, resetProgress } = useAchievement();
  const [showSimPanel, setShowSimPanel] = useState(false);

  const getVal = (id) => {
    const found = achievements.find((a) => a.id === id);
    return found ? found.current : 0;
  };

  return (
    <div className="space-y-10 min-h-[70vh] py-4 pb-10 animate-fade-in">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-100 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 md:text-4xl">
            Bintang Achievement
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Kumpulkan bintang dan buka lencana memasak otomatis dari aktivitasmu di MakanYuk!.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSimPanel((prev) => !prev)}
          className="self-start sm:self-auto inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-gray-800 bg-white border border-gray-200 px-3.5 py-2 rounded-xl transition cursor-pointer"
        >
          <span>Mode Simulasi Demo</span>
          {showSimPanel ? <FaChevronUp className="text-[10px]" /> : <FaChevronDown className="text-[10px]" />}
        </button>
      </div>

      {/* Grid Statistik */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
            <FaTrophy className="text-xl" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
              Total Lencana
            </p>
            <p className="text-2xl font-black text-gray-800">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-green-50 text-green-600 rounded-xl">
            <FaLockOpen className="text-xl" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
              Terbuka
            </p>
            <p className="text-2xl font-black text-green-600">{stats.unlocked}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-xl">
            <FaLock className="text-xl" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
              Terkunci
            </p>
            <p className="text-2xl font-black text-amber-500">{stats.locked}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-purple-50 text-purple-600 rounded-xl">
            <FaChartLine className="text-xl" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
              Pencapaian
            </p>
            <p className="text-2xl font-black text-purple-600">{stats.percentage}%</p>
          </div>
        </div>
      </div>

      {/* Panel Simulasi Opsional (Terlipat secara default agar rapi bagi pengguna umum) */}
      {showSimPanel && (
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-3xl p-6 shadow-md space-y-4 animate-fade-in">
          <div className="space-y-1">
            <h2 className="text-base font-bold flex items-center gap-2">
              <span>Panel Simulasi Pengujian</span>
              <span className="text-[10px] bg-gray-700 text-gray-300 font-semibold px-2.5 py-0.5 rounded-full">
                Demo Mode
              </span>
            </h2>
            <p className="text-xs text-gray-400">
              Gunakan tombol di bawah ini jika ingin mendemonstrasikan pembukaan lencana secara instan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => updateProgress('favoritesCount', getVal('beginner_chef') + 1)}
              className="flex items-center justify-between px-4 py-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl text-xs font-semibold transition cursor-pointer"
            >
              <span>+1 Simpan Favorit</span>
              <FaPlus className="text-[10px] text-green-400" />
            </button>

            <button
              type="button"
              onClick={() => updateProgress('detailViewsCount', getVal('home_cook') + 1)}
              className="flex items-center justify-between px-4 py-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl text-xs font-semibold transition cursor-pointer"
            >
              <span>+1 Buka Detail Resep</span>
              <FaPlus className="text-[10px] text-green-400" />
            </button>

            <button
              type="button"
              onClick={() => {
                const current = getVal('weekly_planner');
                updateProgress('plannerDaysCount', current < 7 ? current + 1 : 7);
              }}
              className="flex items-center justify-between px-4 py-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl text-xs font-semibold transition cursor-pointer"
            >
              <span>+1 Hari Meal Planner</span>
              <FaPlus className="text-[10px] text-green-400" />
            </button>

            <button
              type="button"
              onClick={() => updateProgress('exploredRecipesCount', getVal('recipe_explorer') + 1)}
              className="flex items-center justify-between px-4 py-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl text-xs font-semibold transition cursor-pointer"
            >
              <span>+1 Eksplorasi Resep</span>
              <FaPlus className="text-[10px] text-green-400" />
            </button>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={resetProgress}
              className="flex items-center gap-1.5 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/20 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              <FaRotateLeft className="text-[10px]" />
              <span>Reset Progress</span>
            </button>
          </div>
        </div>
      )}

      {/* Grid List Achievement Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((ach) => (
          <AchievementCard key={ach.id} achievement={ach} />
        ))}
      </div>
    </div>
  );
}
