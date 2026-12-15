import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';

interface AdminLoginProps {
  onSuccess: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === 'nicolesquives' && password === 'emprendimiento2026') {
      setError('');
      onSuccess();
    } else {
      setError('Usuario o contraseña incorrectos. Verifica tus credenciales.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6FA] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-2 mb-1">
            <svg
              viewBox="0 0 36 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-5 text-[#8A65B3]"
              aria-hidden="true"
            >
              <circle cx="13" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9" />
              <circle cx="23" cy="12" r="8.5" stroke="#B59AD6" strokeWidth="1.9" />
            </svg>
            <span className="font-editorial text-3xl font-semibold text-[#241B30]">Juntos</span>
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-[#241B30]">
            Panel de Administración
          </h1>
          <p className="text-sm text-[#5E546B]">
            Ingresa tus credenciales para gestionar catálogo, pedidos y analíticas.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-[#E2DBF0] p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(36,27,48,0.08)] space-y-5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#EFE8F8] text-[#8A65B3] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1.5">
              Usuario
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ingresa tu usuario"
              className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 pr-11 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E546B] hover:text-[#8A65B3]"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#8A65B3] bg-[#EFE8F8] border border-[#D6C5EC] px-3.5 py-2.5 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-3d w-full py-3.5 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-bold"
          >
            Ingresar al Panel
          </button>
        </form>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E546B] hover:text-[#8A65B3]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda pública
          </Link>
        </div>
      </div>
    </div>
  );
};
