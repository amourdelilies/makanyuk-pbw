import { FaMagic } from 'react-icons/fa';

export default function GeneratePlannerButton({ onClick, disabled, label = 'Generate Otomatis' }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl shadow-md transition cursor-pointer"
    >
      <FaMagic />
      <span>{label}</span>
    </button>
  );
}
