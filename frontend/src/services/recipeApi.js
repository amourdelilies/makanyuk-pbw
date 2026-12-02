const RAW_BASE_URL =
  import.meta.env.VITE_RECIPE_API_URL || 'https://makan-yuk.vercel.app/api/recipe';
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

async function safeFetchJson(url) {
  const response = await fetch(url, { method: 'GET' });
  if (!response.ok) {
    throw new Error(`Layanan resep sedang sibuk (Kode ${response.status}). Silakan coba sesaat lagi.`);
  }
  return response.json();
}

export function estimateRecipeMetrics(recipe) {
  const title = (recipe?.title || recipe?.recipe_name || 'Resep Nusantara').trim();
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 17 + title.charCodeAt(i)) >>> 0;
  }

  const rawTime = Number(recipe?.estimated_time || recipe?.time || recipe?.duration);
  const time = Number.isFinite(rawTime) && rawTime > 0 ? rawTime : 15 + (hash % 40);

  const rawCal = Number(recipe?.calories || recipe?.estimatedCalories || recipe?.cal);
  const calories = Number.isFinite(rawCal) && rawCal > 0 ? rawCal : 220 + (hash % 380);

  const rawRating = Number(recipe?.rating);
  const rating =
    Number.isFinite(rawRating) && rawRating > 0
      ? rawRating.toFixed(1)
      : (4.4 + (hash % 6) * 0.1).toFixed(1);

  return { time, calories, rating };
}

export async function getRecommendation(limit = 12) {
  const data = await safeFetchJson(`${BASE_URL}/recommendation?limit=${limit}`);
  if (Array.isArray(data)) return { status: 'success', results: data };
  return data;
}

export async function searchByIngredients(ingredients, limit = 24) {
  const cleaned = (ingredients || '').trim();
  if (!cleaned) return getRecommendation(limit);

  try {
    const url = `${BASE_URL}/cari-bahan?bahan=${encodeURIComponent(cleaned)}&limit=${limit}`;
    const data = await safeFetchJson(url);
    if (Array.isArray(data)) return { status: 'success', results: data };
    if (data?.results) return data;
  } catch {
    // Fallback ke endpoint daftar resep umum lalu filter di sisi klien jika endpoint cari-bahan terkendala
  }

  const fallback = await safeFetchJson(`${BASE_URL}`);
  const rawList = Array.isArray(fallback) ? fallback : fallback?.results || [];
  const terms = cleaned
    .toLowerCase()
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const filtered = rawList.filter((item) => {
    const titleStr = (item.title || item.recipe_name || '').toLowerCase();
    const ingStr = Array.isArray(item.ingredients)
      ? item.ingredients.join(' ').toLowerCase()
      : String(item.ingredients || item.ingredients_list || '').toLowerCase();
    return terms.every((term) => titleStr.includes(term) || ingStr.includes(term));
  });

  return { status: 'success', results: filtered.slice(0, limit) };
}

export async function filterRecipe({ category, cookTime, maxCalories, limit = 24 }) {
  let url = `${BASE_URL}/filter?limit=${limit}`;
  if (category) url += `&category=${encodeURIComponent(category.toLowerCase())}`;
  if (cookTime) url += `&waktu_max=${encodeURIComponent(cookTime)}`;

  const data = await safeFetchJson(url);
  let results = Array.isArray(data) ? data : data?.results || [];

  if (maxCalories) {
    results = results.filter((r) => estimateRecipeMetrics(r).calories <= Number(maxCalories));
  }

  return { status: 'success', results };
}

export async function getFoodCategory(categoryId, limit = 12) {
  return safeFetchJson(`${BASE_URL}/food-category?limit=${limit}&category_id=${categoryId}`);
}

export async function getIngredientCategory(categoryId = 0, limit = 12) {
  if (!categoryId || Number(categoryId) === 0) {
    return getRecommendation(limit);
  }
  const url = `${BASE_URL}/ingredients-category?limit=${limit}&category_id=${categoryId}`;
  return safeFetchJson(url);
}

export async function getRecipeDetail(recipeId) {
  if (recipeId === undefined || recipeId === null || recipeId === '') {
    throw new Error('ID resep tidak valid.');
  }
  return safeFetchJson(`${BASE_URL}/detail/${encodeURIComponent(recipeId)}`);
}
