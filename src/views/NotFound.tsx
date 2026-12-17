import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center h-full bg-white text-center px-8" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <p className="text-8xl font-bold text-gray-100 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>404</p>
      <h1 className="text-xl font-semibold text-gray-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Page not found</h1>
      <p className="text-gray-500 text-sm mb-6">The page you're looking for doesn't exist.</p>
      <button
        onClick={() => navigate('/')}
        className="bg-gray-900 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-gray-700 transition-colors"
      >
        Go home
      </button>
    </div>
  );
}
