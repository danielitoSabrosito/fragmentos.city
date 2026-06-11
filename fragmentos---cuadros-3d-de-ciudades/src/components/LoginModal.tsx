/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Lock, X, LogIn } from "lucide-react";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (username: string, isAdmin: boolean) => void;
}

export default function LoginModal({ isOpen, onClose, onLogin }: LoginModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const normalizedUser = username.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!normalizedUser || !cleanPassword) {
      setError("Por favor, ingresa tus credenciales completas.");
      return;
    }

    // Validar administrador
    if (normalizedUser === "admin" && cleanPassword === "admin123") {
      onLogin("admin", true);
      setUsername("");
      setPassword("");
    } 
    // Validar usuario común
    else if (normalizedUser === "daniel" && cleanPassword === "daniel123") {
      onLogin("daniel", false);
      setUsername("");
      setPassword("");
    } 
    // Credenciales incorrectas
    else {
      setError("Usuario o contraseña incorrectos. Intenta nuevamente.");
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl border border-gray-100 rounded-none text-black animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-black transition-colors focus:outline-none"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-light tracking-tight mb-2 text-center">Acceder</h2>
        <p className="text-xs text-gray-500 font-mono tracking-wider text-center uppercase mb-8">
          Portal de Autenticación
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-200 p-3 mb-6 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-black">
              Usuario
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej. admin"
                className="w-full bg-[#FAFAFA] border border-gray-200 p-3 pl-10 text-sm focus:border-black outline-none transition-colors"
                autoFocus
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-black">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#FAFAFA] border border-gray-200 p-3 pl-10 text-sm focus:border-black outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-black hover:bg-neutral-900 text-white p-4 text-[10px] font-mono tracking-[0.2em] uppercase font-bold flex items-center justify-center gap-2 transition-colors mt-2"
          >
             Iniciar Sesión <LogIn className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
