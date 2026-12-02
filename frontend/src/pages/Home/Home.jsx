import Hero from '../../components/Hero/Hero';
import SearchCard from '../../components/SearchCard/SearchCard';
import Features from '../../components/Features/Features';
import TrendingRecipe from '../../components/TrendingRecipe/TrendingRecipe';
import CategorySection from '../../components/CategorySection/CategorySection';
import Reviews from '../../components/Reviews/Reviews';
import Faq from '../../components/Faq/Faq';

export default function Home() {
  return (
    <div className="space-y-24 pb-12 animate-fade-in">
      {/* 1. Hero & Search Area */}
      <div className="relative">
        <Hero />
        <div className="relative -mt-10 md:-mt-14 z-20 max-w-4xl mx-auto px-3 sm:px-6">
          <SearchCard />
        </div>
      </div>

      {/* 2. Fitur Utama */}
      <Features />

      {/* 3. Resep Populer */}
      <TrendingRecipe />

      {/* 4. Jelajahi Kategori */}
      <CategorySection />

      {/* 5. CTA Banner & Testimoni Pengguna */}
      <Reviews />

      {/* 6. FAQ Akordion */}
      <Faq />
    </div>
  );
}
