import { useState } from 'react';
import { FaTrashAlt } from 'react-icons/fa';
import Swal from 'sweetalert2';
import RecipeModal from '../../components/WeeklyPlanner/modal/RecipeModal';
import GeneratePlannerButton from '../../components/WeeklyPlanner/modal/GeneratePlannerButton';
import GeneratePlannerModal from '../../components/WeeklyPlanner/modal/GeneratePlannerModal';
import WeeklyPlannerGrid from '../../components/WeeklyPlanner/modal/WeeklyPlannerGrid';
import {
  filterRecipe,
  getRecommendation,
  searchByIngredients,
} from '../../services/recipeApi';
import getRecipeImage from '../../utils/getRecipeImage';
import { useApp } from '../../context/AppContext';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const MEALS = ['Sarapan', 'Makan Siang', 'Makan Malam'];

export default function WeeklyPlanner() {
  const {
    plannerData,
    plannedDaysCount,
    setPlannerCell,
    removePlannerCell,
    mergePlannerData,
    clearPlanner,
  } = useApp();

  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleCellClick = (day, meal) => {
    setSelectedDay(day);
    setSelectedMeal(meal);
    setIsModalOpen(true);
  };

  const handleSaveRecipe = (recipe) => {
    const title = recipe.title || recipe.recipe_name || 'Menu Pilihan';
    const plannerRecipe = {
      id: recipe.id ?? recipe.recipe_id ?? null,
      title,
      image: getRecipeImage(title, recipe.image),
      ingredients: recipe.ingredients,
      steps: recipe.steps,
    };

    setPlannerCell(selectedDay, selectedMeal, plannerRecipe);
    setIsModalOpen(false);
  };

  const handleClearAll = async () => {
    const res = await Swal.fire({
      title: 'Kosongkan Jadwal Mingguan?',
      text: 'Seluruh menu yang sudah tersusun minggu ini akan dihapus.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Kosongkan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
    });

    if (res.isConfirmed) {
      clearPlanner();
    }
  };

  const handleGeneratePlanner = async ({ mode, criteria }) => {
    try {
      setGenerating(true);
      let response;

      if (criteria.ingredients && criteria.ingredients.trim()) {
        response = await searchByIngredients(criteria.ingredients, 21);
      } else if (criteria.category || criteria.cookTime) {
        response = await filterRecipe({
          category: criteria.category,
          cookTime: criteria.cookTime,
          limit: 21,
        });
      } else {
        response = await getRecommendation(21);
      }

      const recipes = response?.results || [];
      if (recipes.length === 0) {
        Swal.fire({
          title: 'Resep Tidak Ditemukan',
          text: 'Tidak ada resep yang cocok dengan kriteria tersebut. Coba longgarkan filter bahan atau waktu memasak.',
          icon: 'info',
          confirmButtonColor: '#15803d',
        });
        return;
      }

      const planner = {};
      let index = 0;

      const nextRecipe = () => {
        const recipe = recipes[index % recipes.length];
        index += 1;
        const title = recipe.title || recipe.recipe_name || 'Menu Pilihan';
        return {
          id: recipe.id ?? recipe.recipe_id ?? null,
          title,
          image: getRecipeImage(title, recipe.image),
          ingredients: recipe.ingredients,
          steps: recipe.steps,
        };
      };

      switch (mode) {
        case 'FULL_WEEK':
          DAYS.forEach((day) => {
            planner[day] = {};
            MEALS.forEach((meal) => {
              planner[day][meal] = nextRecipe();
            });
          });
          break;
        case 'BREAKFAST':
          DAYS.forEach((day) => {
            planner[day] = { Sarapan: nextRecipe() };
          });
          break;
        case 'LUNCH':
          DAYS.forEach((day) => {
            planner[day] = { 'Makan Siang': nextRecipe() };
          });
          break;
        case 'DINNER':
          DAYS.forEach((day) => {
            planner[day] = { 'Makan Malam': nextRecipe() };
          });
          break;
        case 'DAY': {
          const targetDay = criteria.day || 'Senin';
          planner[targetDay] = {};
          MEALS.forEach((meal) => {
            planner[targetDay][meal] = nextRecipe();
          });
          break;
        }
        default:
          break;
      }

      mergePlannerData(planner);
      Swal.fire({
        title: 'Jadwal Berhasil Disusun!',
        text: 'Menu mingguanmu telah diperbarui otomatis.',
        icon: 'success',
        confirmButtonColor: '#15803d',
        timer: 1600,
      });
    } catch (err) {
      Swal.fire({
        title: 'Gagal Menyusun Jadwal',
        text: err.message || 'Terjadi kendala saat mengambil rekomendasi resep.',
        icon: 'error',
        confirmButtonColor: '#15803d',
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="py-4 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full">
            Terisi {plannedDaysCount} / 7 Hari
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Weekly Meal Planner
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Klik kotak jadwal untuk memilih resep manual atau gunakan tombol Generate Otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {plannedDaysCount > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="flex items-center gap-2 px-4 py-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              <FaTrashAlt className="text-xs" />
              <span>Kosongkan</span>
            </button>
          )}
          <GeneratePlannerButton
            disabled={generating}
            label={generating ? 'Menyusun Jadwal...' : 'Generate Otomatis'}
            onClick={() => setIsGenerateOpen(true)}
          />
        </div>
      </div>

      <WeeklyPlannerGrid
        plannerData={plannerData}
        onCellClick={handleCellClick}
        onRemoveCell={removePlannerCell}
      />

      <RecipeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedDay={selectedDay}
        selectedMeal={selectedMeal}
        onSave={handleSaveRecipe}
      />

      <GeneratePlannerModal
        isOpen={isGenerateOpen}
        onClose={() => setIsGenerateOpen(false)}
        onGenerate={handleGeneratePlanner}
      />
    </div>
  );
}
