import { useEffect, useRef, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { FaPaperPlane, FaRobot, FaTimes } from 'react-icons/fa';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import useYukBot from '../../hooks/useGemini';

const QUICK_PROMPTS = [
  'Telur, tomat',
  'Ganti santan',
  'Rendang tanpa daging sapi',
  'Menu Planner',
];

export default function MainLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);
  const { messages, sendMessage, isTyping } = useYukBot();

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    const text = input;
    setInput('');
    sendMessage(text);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between font-sans selection:bg-green-100 selection:text-green-800 relative">
      <Navbar />

      <main className="grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 transition-all duration-300">
        <Outlet />
      </main>

      {/* WIDGET YUKBOT PINTAR MELAYANG */}
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50">
        {isOpen && (
          <div className="mb-3 w-[calc(100vw-2.5rem)] max-w-96 h-[480px] bg-white border border-gray-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-fade-in">
            {/* Header Jendela Chat */}
            <div className="bg-green-700 text-white px-4 py-3.5 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-xl">
                  <FaRobot className="text-lg" />
                </div>
                <div>
                  <h2 className="font-black text-sm leading-tight">YukBot Pintar</h2>
                  <p className="text-[11px] text-green-100 font-medium">
                    Pencari Resep &amp; Tips Substitusi Bahan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup jendela obrolan YukBot"
                className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
              >
                <FaTimes className="text-sm" />
              </button>
            </div>

            {/* Area Balon Obrolan */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50/60">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-medium leading-relaxed whitespace-pre-line shadow-2xs ${
                      msg.isBot
                        ? 'bg-white text-gray-700 rounded-tl-xs border border-gray-100'
                        : 'bg-green-700 text-white rounded-tr-xs'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.linkTo && (
                      <Link
                        to={msg.linkTo}
                        onClick={() => setIsOpen(false)}
                        className="mt-2 inline-block text-xs font-extrabold text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition"
                      >
                        {msg.linkLabel || 'Buka Halaman →'}
                      </Link>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-400 rounded-2xl rounded-tl-xs border border-gray-100 px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chip Pertanyaan Cepat */}
            <div className="px-3 py-2 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isTyping}
                  onClick={() => sendMessage(prompt)}
                  className="text-[11px] font-semibold text-green-800 bg-green-50 hover:bg-green-100 border border-green-100 px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Form Input Ketik Pesan */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-gray-100 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isTyping}
                aria-label="Ketik pesan untuk YukBot"
                placeholder={
                  isTyping
                    ? 'YukBot sedang mencari resep...'
                    : 'Ketik bahan kulkas atau tanya tips...'
                }
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs sm:text-sm text-gray-700 outline-none focus:bg-white focus:border-green-700 transition disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isTyping || !input.trim()}
                aria-label="Kirim pesan"
                className="bg-green-700 text-white p-3 rounded-xl hover:bg-green-800 transition shadow-sm disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer"
              >
                <FaPaperPlane className="text-xs" />
              </button>
            </form>
          </div>
        )}

        {/* Tombol Bundar Pembuka Chatbot */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'Tutup asisten YukBot' : 'Buka asisten YukBot'}
            aria-expanded={isOpen}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer ${
              isOpen ? 'bg-red-500' : 'bg-green-700 hover:bg-green-800'
            }`}
          >
            {isOpen ? <FaTimes className="text-xl" /> : <FaRobot className="text-2xl" />}
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
