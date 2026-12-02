export const FALLBACK_RECIPE_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop';

const KEYWORD_IMAGES = [
  {
    match: ['nasi goreng', 'nasgor'],
    urls: [
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['mie', 'bakmi', 'bihun', 'kwetiau', 'pasta'],
    urls: [
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['bakso', 'baso'],
    urls: [
      'https://images.unsplash.com/photo-1651473117978-43e8ea476a6e?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['soto', 'sup', 'sop', 'kuah', 'rawon', 'tongseng', 'sayur asem', 'lodeh'],
    urls: [
      'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1607532941433-304659e8198a?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['sate', 'bakar', 'panggang'],
    urls: [
      'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['ayam'],
    urls: [
      'https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1606755962773-d324e0a13086?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['rendang', 'sapi', 'kambing', 'daging', 'semur', 'empal', 'dendeng'],
    urls: [
      'https://images.unsplash.com/photo-1603048588665-791ca8aea617?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['ikan', 'tongkol', 'tuna', 'lele', 'gurame', 'salmon', 'bandeng'],
    urls: [
      'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['udang', 'cumi', 'kepiting', 'kerang', 'seafood'],
    urls: [
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['telur', 'omelet', 'dadar', 'ceplok', 'orak'],
    urls: [
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['tahu', 'tempe', 'mendoan', 'bacem', 'orek'],
    urls: [
      'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['salad', 'sehat', 'diet', 'sayur', 'capcay', 'tumis', 'oseng', 'kangkung', 'bayam'],
    urls: [
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop',
    ],
  },
  {
    match: ['roti', 'sandwich', 'bubur', 'sarapan', 'pancake', 'pisang'],
    urls: [
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=600&auto=format&fit=crop',
    ],
  },
];

const GENERAL_INDONESIAN_FOOD = [
  'https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541832676-9b763b0239ab?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=600&auto=format&fit=crop',
];

export default function getRecipeImage(title, existingImage) {
  if (
    existingImage &&
    typeof existingImage === 'string' &&
    existingImage.startsWith('http') &&
    !existingImage.includes('source.unsplash.com') &&
    !existingImage.includes('cookpad.com')
  ) {
    return existingImage;
  }

  const cleanTitle = (title || '').toLowerCase().trim();
  if (!cleanTitle) return FALLBACK_RECIPE_IMAGE;

  let hash = 0;
  for (let i = 0; i < cleanTitle.length; i += 1) {
    hash = (hash * 31 + cleanTitle.charCodeAt(i)) >>> 0;
  }

  for (const group of KEYWORD_IMAGES) {
    if (group.match.some((kw) => cleanTitle.includes(kw))) {
      return group.urls[hash % group.urls.length];
    }
  }

  return GENERAL_INDONESIAN_FOOD[hash % GENERAL_INDONESIAN_FOOD.length];
}
