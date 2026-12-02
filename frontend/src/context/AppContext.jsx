import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import { achievementsList } from '../data/achievements';
import getRecipeImage from '../utils/getRecipeImage';
import { estimateRecipeMetrics } from '../services/recipeApi';
import {
  fetchUserCloudState,
  getStoredSession,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateAccountName,
  upsertUserCloudState,
} from '../lib/supabase';

const AppContext = createContext(null);

const BOOKMARKS_STORAGE_KEY = 'makanyuk_bookmarks_v2';
const PLANNER_STORAGE_KEY = 'makanyuk_planner_v2';
const ACHIEVEMENTS_STORAGE_KEY = 'makanyuk_achievements_v2';

const DEFAULT_ACHIEVEMENT_STATE = {
  favoritesCount: 0,
  detailViewsCount: 0,
  plannerDaysCount: 0,
  exploredRecipesCount: 0,
  viewedIds: [],
  notifiedIds: [],
};

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getStorageKey(baseKey, userId) {
  return userId ? `${baseKey}_${userId}` : `${baseKey}_guest`;
}

function countPlannedDays(plannerObj) {
  if (!plannerObj || typeof plannerObj !== 'object') return 0;
  return Object.values(plannerObj).filter(
    (mealsObj) => mealsObj && typeof mealsObj === 'object' && Object.keys(mealsObj).length > 0
  ).length;
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());
  const user = session?.user || null;
  const userId = user?.id || null;

  const [bookmarks, setBookmarks] = useState(() =>
    readJsonStorage(getStorageKey(BOOKMARKS_STORAGE_KEY, getStoredSession()?.user?.id), [])
  );
  const [plannerData, setPlannerData] = useState(() =>
    readJsonStorage(getStorageKey(PLANNER_STORAGE_KEY, getStoredSession()?.user?.id), {})
  );
  const [achievementState, setAchievementState] = useState(() =>
    readJsonStorage(
      getStorageKey(ACHIEVEMENTS_STORAGE_KEY, getStoredSession()?.user?.id),
      DEFAULT_ACHIEVEMENT_STATE
    )
  );

  const syncTimerRef = useRef(null);

  const loadLocalForUser = useCallback((targetUserId) => {
    setBookmarks(readJsonStorage(getStorageKey(BOOKMARKS_STORAGE_KEY, targetUserId), []));
    setPlannerData(readJsonStorage(getStorageKey(PLANNER_STORAGE_KEY, targetUserId), {}));
    setAchievementState(
      readJsonStorage(
        getStorageKey(ACHIEVEMENTS_STORAGE_KEY, targetUserId),
        DEFAULT_ACHIEVEMENT_STATE
      )
    );
  }, []);

  // Sinkronisasi asinkron dari Supabase Cloud ketika sesi aktif
  useEffect(() => {
    let active = true;
    if (session?.accessToken && user?.provider === 'supabase') {
      fetchUserCloudState(session).then((cloud) => {
        if (!active || !cloud) return;
        if (Array.isArray(cloud.bookmarks)) {
          setBookmarks(cloud.bookmarks);
          localStorage.setItem(
            getStorageKey(BOOKMARKS_STORAGE_KEY, userId),
            JSON.stringify(cloud.bookmarks)
          );
        }
        if (cloud.planner && typeof cloud.planner === 'object') {
          setPlannerData(cloud.planner);
          localStorage.setItem(
            getStorageKey(PLANNER_STORAGE_KEY, userId),
            JSON.stringify(cloud.planner)
          );
        }
        if (cloud.achievements && typeof cloud.achievements === 'object') {
          const mergedAch = { ...DEFAULT_ACHIEVEMENT_STATE, ...cloud.achievements };
          setAchievementState(mergedAch);
          localStorage.setItem(
            getStorageKey(ACHIEVEMENTS_STORAGE_KEY, userId),
            JSON.stringify(mergedAch)
          );
        }
      });
    }

    return () => {
      active = false;
    };
  }, [userId, session, user?.provider]);

  const scheduleCloudSync = useCallback(
    (nextBookmarks, nextPlanner, nextAch) => {
      if (!session?.accessToken || session.user?.provider !== 'supabase') return;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        upsertUserCloudState(session, {
          bookmarks: nextBookmarks,
          planner: nextPlanner,
          achievements: nextAch,
        });
      }, 600);
    },
    [session]
  );

  const persistAll = useCallback(
    (nextBookmarks, nextPlanner, nextAch) => {
      localStorage.setItem(
        getStorageKey(BOOKMARKS_STORAGE_KEY, userId),
        JSON.stringify(nextBookmarks)
      );
      localStorage.setItem(
        getStorageKey(PLANNER_STORAGE_KEY, userId),
        JSON.stringify(nextPlanner)
      );
      localStorage.setItem(
        getStorageKey(ACHIEVEMENTS_STORAGE_KEY, userId),
        JSON.stringify(nextAch)
      );
      scheduleCloudSync(nextBookmarks, nextPlanner, nextAch);
    },
    [userId, scheduleCloudSync]
  );

  const checkAndNotifyAchievements = useCallback((candidateAchState) => {
    const computed = achievementsList.map((ach) => {
      if (ach.id === 'master_chef') return { ...ach, current: 0, isUnlocked: false };
      const current = Math.min(candidateAchState[ach.key] || 0, ach.maxProgress);
      return { ...ach, current, isUnlocked: current >= ach.maxProgress };
    });

    const othersUnlocked = computed.filter((a) => a.id !== 'master_chef' && a.isUnlocked).length;
    const masterIdx = computed.findIndex((a) => a.id === 'master_chef');
    if (masterIdx !== -1) {
      computed[masterIdx].current = othersUnlocked;
      computed[masterIdx].isUnlocked = othersUnlocked >= 4;
    }

    const newlyUnlocked = computed.filter(
      (ach) => ach.isUnlocked && !(candidateAchState.notifiedIds || []).includes(ach.id)
    );

    if (newlyUnlocked.length > 0) {
      const topUnlock = newlyUnlocked[newlyUnlocked.length - 1];
      Swal.fire({
        title: 'Achievement Terbuka!',
        html: `
          <div style="margin-top: 8px;">
            <div style="font-size: 28px;">${'⭐'.repeat(topUnlock.stars)}</div>
            <h4 style="font-weight: 800; color: #166534; font-size: 18px; margin-top: 6px;">${topUnlock.name}</h4>
            <p style="font-size: 13px; color: #4b5563; margin-top: 4px;">${topUnlock.description}</p>
          </div>
        `,
        icon: 'success',
        confirmButtonText: 'Mantap!',
        confirmButtonColor: '#15803d',
      });

      return {
        ...candidateAchState,
        notifiedIds: [
          ...(candidateAchState.notifiedIds || []),
          ...newlyUnlocked.map((u) => u.id),
        ],
      };
    }

    return candidateAchState;
  }, []);

  // ==================== AUTENTIKASI ====================
  const login = useCallback(
    async ({ email, password }) => {
      const newSession = await loginAccount({ email, password });
      loadLocalForUser(newSession?.user?.id || null);
      setSession(newSession);
      return newSession;
    },
    [loadLocalForUser]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const result = await registerAccount({ name, email, password });
      if (result.session) {
        loadLocalForUser(result.session.user?.id || null);
        setSession(result.session);
      }
      return result;
    },
    [loadLocalForUser]
  );

  const logout = useCallback(async () => {
    await logoutAccount();
    loadLocalForUser(null);
    setSession(null);
  }, [loadLocalForUser]);

  const updateProfileName = useCallback(async (newName) => {
    const updatedUser = await updateAccountName(newName);
    setSession((prev) => (prev ? { ...prev, user: updatedUser } : null));
    return updatedUser;
  }, []);

  // ==================== BOOKMARK / DAFTAR SAYA ====================
  const normalizeRecipeItem = useCallback((recipe) => {
    const title = recipe?.title || recipe?.recipe_name || 'Resep Pilihan';
    const id = String(recipe?.id ?? recipe?.recipe_id ?? title.toLowerCase().replace(/\s+/g, '-'));
    const metrics = estimateRecipeMetrics(recipe);
    return {
      id,
      title,
      category: recipe?.category || 'Nusantara',
      image: getRecipeImage(title, recipe?.image || recipe?.img),
      time: metrics.time,
      calories: metrics.calories,
      rating: metrics.rating,
      ingredients: recipe?.ingredients || '',
      steps: recipe?.steps || '',
    };
  }, []);

  const isBookmarked = useCallback(
    (recipeOrId) => {
      const targetId =
        typeof recipeOrId === 'object'
          ? String(
              recipeOrId?.id ??
                recipeOrId?.recipe_id ??
                (recipeOrId?.title || recipeOrId?.recipe_name || '')
                  .toLowerCase()
                  .replace(/\s+/g, '-')
            )
          : String(recipeOrId);
      return bookmarks.some((b) => String(b.id) === targetId);
    },
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    (recipe) => {
      const normalized = normalizeRecipeItem(recipe);
      const exists = bookmarks.some((b) => String(b.id) === normalized.id);
      const nextBookmarks = exists
        ? bookmarks.filter((b) => String(b.id) !== normalized.id)
        : [normalized, ...bookmarks];

      const nextFavCount = Math.max(achievementState.favoritesCount, nextBookmarks.length);
      const nextAch = checkAndNotifyAchievements({
        ...achievementState,
        favoritesCount: nextFavCount,
      });

      setBookmarks(nextBookmarks);
      setAchievementState(nextAch);
      persistAll(nextBookmarks, plannerData, nextAch);
      return !exists;
    },
    [bookmarks, achievementState, plannerData, normalizeRecipeItem, checkAndNotifyAchievements, persistAll]
  );

  // ==================== WEEKLY PLANNER ====================
  const setPlannerCell = useCallback(
    (day, meal, recipe) => {
      const nextPlanner = {
        ...plannerData,
        [day]: {
          ...(plannerData[day] || {}),
          [meal]: recipe,
        },
      };
      const plannedDays = countPlannedDays(nextPlanner);
      const nextAch = checkAndNotifyAchievements({
        ...achievementState,
        plannerDaysCount: Math.max(achievementState.plannerDaysCount, plannedDays),
      });

      setPlannerData(nextPlanner);
      setAchievementState(nextAch);
      persistAll(bookmarks, nextPlanner, nextAch);
    },
    [plannerData, achievementState, bookmarks, checkAndNotifyAchievements, persistAll]
  );

  const removePlannerCell = useCallback(
    (day, meal) => {
      const dayMeals = { ...(plannerData[day] || {}) };
      delete dayMeals[meal];
      const nextPlanner = { ...plannerData };
      if (Object.keys(dayMeals).length === 0) {
        delete nextPlanner[day];
      } else {
        nextPlanner[day] = dayMeals;
      }
      setPlannerData(nextPlanner);
      persistAll(bookmarks, nextPlanner, achievementState);
    },
    [plannerData, bookmarks, achievementState, persistAll]
  );

  const mergePlannerData = useCallback(
    (generatedPlanner) => {
      const nextPlanner = { ...plannerData };
      Object.entries(generatedPlanner).forEach(([day, mealsObj]) => {
        nextPlanner[day] = {
          ...(nextPlanner[day] || {}),
          ...mealsObj,
        };
      });

      const plannedDays = countPlannedDays(nextPlanner);
      const nextAch = checkAndNotifyAchievements({
        ...achievementState,
        plannerDaysCount: Math.max(achievementState.plannerDaysCount, plannedDays),
      });

      setPlannerData(nextPlanner);
      setAchievementState(nextAch);
      persistAll(bookmarks, nextPlanner, nextAch);
    },
    [plannerData, achievementState, bookmarks, checkAndNotifyAchievements, persistAll]
  );

  const clearPlanner = useCallback(() => {
    setPlannerData({});
    persistAll(bookmarks, {}, achievementState);
  }, [bookmarks, achievementState, persistAll]);

  // ==================== ACHIEVEMENT TRACKING ====================
  const recordDetailView = useCallback(
    (recipeIdentifier) => {
      const idStr = String(recipeIdentifier || 'unknown');
      const viewedIds = achievementState.viewedIds || [];
      const isNewRecipe = !viewedIds.includes(idStr);
      const nextViewedIds = isNewRecipe ? [...viewedIds, idStr] : viewedIds;

      const nextAch = checkAndNotifyAchievements({
        ...achievementState,
        detailViewsCount: (achievementState.detailViewsCount || 0) + 1,
        exploredRecipesCount: Math.max(
          achievementState.exploredRecipesCount || 0,
          nextViewedIds.length
        ),
        viewedIds: nextViewedIds,
      });

      setAchievementState(nextAch);
      persistAll(bookmarks, plannerData, nextAch);
    },
    [achievementState, bookmarks, plannerData, checkAndNotifyAchievements, persistAll]
  );

  const updateAchievementProgress = useCallback(
    (key, val) => {
      const nextAch = checkAndNotifyAchievements({
        ...achievementState,
        [key]: val,
      });
      setAchievementState(nextAch);
      persistAll(bookmarks, plannerData, nextAch);
    },
    [achievementState, bookmarks, plannerData, checkAndNotifyAchievements, persistAll]
  );

  const resetAchievements = useCallback(() => {
    setAchievementState(DEFAULT_ACHIEVEMENT_STATE);
    persistAll(bookmarks, plannerData, DEFAULT_ACHIEVEMENT_STATE);
    Swal.fire({
      title: 'Progress Direset',
      text: 'Seluruh kemajuan achievement Anda telah diatur ulang.',
      icon: 'info',
      confirmButtonColor: '#15803d',
    });
  }, [bookmarks, plannerData, persistAll]);

  const { achievements, achievementStats } = useMemo(() => {
    const list = achievementsList.map((ach) => {
      if (ach.id === 'master_chef') {
        return { ...ach, current: 0, isUnlocked: false };
      }
      const current = Math.min(achievementState[ach.key] || 0, ach.maxProgress);
      return {
        ...ach,
        current,
        isUnlocked: current >= ach.maxProgress,
      };
    });

    const othersUnlocked = list.filter((a) => a.id !== 'master_chef' && a.isUnlocked).length;
    const masterIdx = list.findIndex((a) => a.id === 'master_chef');
    if (masterIdx !== -1) {
      list[masterIdx].current = othersUnlocked;
      list[masterIdx].isUnlocked = othersUnlocked >= 4;
    }

    const total = list.length;
    const unlocked = list.filter((a) => a.isUnlocked).length;
    const locked = total - unlocked;
    const percentage = total > 0 ? Math.round((unlocked / total) * 100) : 0;
    const totalStars = list
      .filter((a) => a.isUnlocked)
      .reduce((sum, item) => sum + item.stars, 0);

    return {
      achievements: list,
      achievementStats: { total, unlocked, locked, percentage, totalStars },
    };
  }, [achievementState]);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: Boolean(user),
      login,
      register,
      logout,
      updateProfileName,
      bookmarks,
      isBookmarked,
      toggleBookmark,
      plannerData,
      plannedDaysCount: countPlannedDays(plannerData),
      setPlannerCell,
      removePlannerCell,
      mergePlannerData,
      clearPlanner,
      achievements,
      achievementStats,
      recordDetailView,
      updateAchievementProgress,
      resetAchievements,
    }),
    [
      user,
      login,
      register,
      logout,
      updateProfileName,
      bookmarks,
      isBookmarked,
      toggleBookmark,
      plannerData,
      setPlannerCell,
      removePlannerCell,
      mergePlannerData,
      clearPlanner,
      achievements,
      achievementStats,
      recordDetailView,
      updateAchievementProgress,
      resetAchievements,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/* eslint-disable react-refresh/only-export-components */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
