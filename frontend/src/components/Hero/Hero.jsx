import heroImage from '../../assets/images/Hero.jpg';

export default function Hero() {
  return (
    <section
      className="relative h-[340px] sm:h-[420px] md:h-[450px] rounded-3xl overflow-hidden bg-cover bg-center shadow-md"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
      {/* Overlay gelap untuk kontras keterbacaan teks */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/65" />

      {/* Konten Utama */}
      <div className="relative z-10 flex flex-col h-full items-center justify-center px-4 text-center pb-8">
        <span className="text-xs font-extrabold uppercase tracking-widest text-green-300 bg-white/10 backdrop-blur-xs px-3.5 py-1 rounded-full mb-3">
          Inspirasi Dapur Nusantara
        </span>
        <h1 className="text-white text-3xl sm:text-5xl md:text-6xl font-black leading-tight drop-shadow-md">
          Mau masak apa
          <br />
          <span className="text-green-400">hari ini?</span>
        </h1>
      </div>
    </section>
  );
}
