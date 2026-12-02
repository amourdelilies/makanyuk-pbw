import { useApp } from '../context/AppContext';

export function useAchievement() {
  const {
    achievements,
    achievementStats,
    updateAchievementProgress,
    resetAchievements,
  } = useApp();

  return {
    achievements,
    stats: achievementStats,
    updateProgress: updateAchievementProgress,
    resetProgress: resetAchievements,
  };
}
