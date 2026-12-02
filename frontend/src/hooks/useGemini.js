import { useState } from 'react';
import { searchByIngredients } from '../services/recipeApi';

const SUBSTITUTION_DICTIONARY = [
  {
    keys: ['santan'],
    reply:
      'Santan habis? Tenang! Kamu bisa ganti pakai susu cair full cream, susu evaporasi, atau krimer bubuk yang dilarutkan air hangat dengan takaran 1:1.',
  },
  {
    keys: ['kecap asin'],
    reply:
      'Kecap asin bisa diganti campuran garam (1/2 sdt) + sedikit gula + 2 sdm air hangat atau kaldu jamur cair agar tetap gurih umami!',
  },
  {
    keys: ['maizena'],
    reply:
      'Tepung maizena habis? Ganti dengan tepung tapioka/kanji (gunakan setengah takaran maizena karena daya kentalnya lebih kuat) atau tepung terigu.',
  },
  {
    keys: ['jeruk nipis', 'lemon'],
    reply:
      'Untuk penguat rasa asam segar atau penghilang amis, jeruk nipis bisa diganti cuka makan (sedikit saja), air asam jawa, atau belimbing wuluh.',
  },
  {
    keys: ['mentega', 'margarin', 'butter'],
    reply:
      'Untuk menumis, mentega/margarin bisa diganti minyak goreng biasa atau minyak kelapa dengan tambahan sejumput garam agar tetap gurih.',
  },
  {
    keys: ['daging sapi', 'tanpa sapi', 'gaada daging sapi', 'tidak ada daging sapi'],
    reply:
      'Tidak ada daging sapi? Kamu tetap bisa masak bumbu Rendang, Semur, atau Tongseng memakai Ayam bagian paha, Telur rebus, Tahu/Tempe, atau Jamur tiram!',
  },
];

const KNOWN_INGREDIENTS = [
  'ayam',
  'telur',
  'tahu',
  'tempe',
  'ikan',
  'udang',
  'cumi',
  'sapi',
  'kambing',
  'tomat',
  'kentang',
  'wortel',
  'kangkung',
  'bayam',
  'mie',
  'nasi',
  'sosis',
  'cabai',
  'bawang',
];

export default function useYukBot() {
  const [messages, setMessages] = useState([
    {
      text: 'Halo! Aku YukBot, asisten dapur pintarmu di MakanYuk! Ketik bahan yang ada di kulkasmu (contoh: "telur, tomat" atau "ayam"), tips substitusi bahan, atau info fitur aplikasi ya!',
      isBot: true,
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = async (rawQuery) => {
    const query = rawQuery.trim();
    if (!query || isTyping) return;

    setMessages((prev) => [...prev, { text: query, isBot: false }]);
    setIsTyping(true);

    const lower = query.toLowerCase();

    try {
      // 1. Cek sapaan
      if (/^(halo|hai|hi|pagi|siang|sore|malam|assalamualaikum)\b/.test(lower)) {
        await new Promise((r) => setTimeout(r, 450));
        setMessages((prev) => [
          ...prev,
          {
            text: 'Halo juga, Teman Masak! Ada bahan apa di dapurmu hari ini? Sebutkan saja bahannya (misal: "ayam, kecap" atau "tahu, telur"), nanti aku carikan resep aslinya!',
            isBot: true,
          },
        ]);
        return;
      }

      // 2. Cek terima kasih
      if (lower.includes('terima kasih') || lower.includes('makasih') || lower.includes('thanks')) {
        await new Promise((r) => setTimeout(r, 400));
        setMessages((prev) => [
          ...prev,
          {
            text: 'Sama-sama! Selamat memasak hidangan lezat hari ini. Jangan lupa simpan resep favoritmu ke Daftar Saya supaya dapat bintang Achievement!',
            isBot: true,
          },
        ]);
        return;
      }

      // 3. Cek kamus substitusi bahan
      const matchedSub = SUBSTITUTION_DICTIONARY.find((item) =>
        item.keys.some((k) => lower.includes(k))
      );
      if (
        matchedSub &&
        (lower.includes('ganti') ||
          lower.includes('habis') ||
          lower.includes('tanpa') ||
          lower.includes('tidak ada') ||
          lower.includes('gaada') ||
          lower.includes('substitusi') ||
          lower.includes('alternatif'))
      ) {
        await new Promise((r) => setTimeout(r, 500));
        setMessages((prev) => [...prev, { text: matchedSub.reply, isBot: true }]);
        return;
      }

      if (lower.includes('ganti') || lower.includes('substitusi') || lower.includes('alternatif')) {
        await new Promise((r) => setTimeout(r, 450));
        setMessages((prev) => [
          ...prev,
          {
            text: 'Bisa banget! Coba sebutkan bahan yang habis, misalnya: "ganti santan", "ganti maizena", "ganti kecap asin", "ganti jeruk nipis", atau "rendang tanpa daging sapi".',
            isBot: true,
          },
        ]);
        return;
      }

      // 4. Cek pertanyaan fitur aplikasi (Planner / Achievement / Favorit)
      if (lower.includes('planner') || lower.includes('jadwal')) {
        await new Promise((r) => setTimeout(r, 450));
        setMessages((prev) => [
          ...prev,
          {
            text: 'Buka menu "Menu Planner" di bagian atas untuk menyusun jadwal Sarapan, Makan Siang, dan Makan Malam selama 7 hari penuh — bisa pilih manual atau Generate Otomatis!',
            isBot: true,
            linkTo: '/planner',
            linkLabel: 'Buka Menu Planner →',
          },
        ]);
        return;
      }

      if (lower.includes('bintang') || lower.includes('achievement') || lower.includes('star')) {
        await new Promise((r) => setTimeout(r, 450));
        setMessages((prev) => [
          ...prev,
          {
            text: 'Kumpulkan Bintang Achievement dengan menyimpan 5 resep favorit, melihat 10 detail resep, atau menyusun jadwal makan 7 hari di Menu Planner!',
            isBot: true,
            linkTo: '/achievement',
            linkLabel: 'Lihat Achievement Saya →',
          },
        ]);
        return;
      }

      // 5. Deteksi bahan masakan & cari langsung ke API Resep MakanYuk!
      const detectedIngredients = KNOWN_INGREDIENTS.filter((ing) => lower.includes(ing));
      const searchTerms =
        detectedIngredients.length > 0
          ? detectedIngredients.join(', ')
          : query
              .replace(
                /\b(resep|masak|masakan|cara|membuat|bikin|olahan|punya|ada|bahan|di|kulkas|apa|ya|dong|tolong|cari|carikan)\b/gi,
                ''
              )
              .trim();

      if (searchTerms.length >= 2) {
        const res = await searchByIngredients(searchTerms, 4);
        const list = res?.results || [];
        if (list.length > 0) {
          const topTitles = list
            .slice(0, 3)
            .map((item, idx) => `${idx + 1}. ${item.title || item.recipe_name}`)
            .join('\n');

          setMessages((prev) => [
            ...prev,
            {
              text: `Dari bahan "${searchTerms}", ini rekomendasi resep lezat yang siap kamu masak:\n${topTitles}`,
              isBot: true,
              linkTo: `/resep?cari=${encodeURIComponent(searchTerms)}`,
              linkLabel: 'Lihat Panduan Masaknya →',
            },
          ]);
          return;
        }
      }

      // Fallback ramah
      setMessages((prev) => [
        ...prev,
        {
          text: 'Hmm, aku belum menemukan resep spesifik untuk itu. Coba ketik nama bahan bakunya langsung (misal: "telur, tomat", "ayam", "tempe", atau "udang"), atau tanya seputar "substitusi bahan" dan "menu planner" ya!',
          isBot: true,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          text: 'Maaf, pencarian resep sedang sibuk sebentar. Kamu tetap bisa langsung menjelajahi ratusan menu di halaman Resep ya!',
          isBot: true,
          linkTo: '/resep',
          linkLabel: 'Jelajahi Resep →',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return { messages, sendMessage, isTyping };
}
