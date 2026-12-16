import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatPEN } from '../utils/format';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, closeSearch } = useCart();
  const { activeProducts, trackProductClick } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      return;
    }
    setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeProducts.slice(0, 4);
    return activeProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query, activeProducts]);

  if (!isSearchOpen) return null;

  const handleSelect = (slug: string, id: string) => {
    trackProductClick(id);
    closeSearch();
    navigate(`/producto/${slug}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#241B30]/45 backdrop-blur-xs"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-2xl bg-[#F7F6FA] rounded-2xl shadow-2xl border border-[#E2DBF0] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-[#E2DBF0]">
          <Search className="w-5 h-5 text-[#8A65B3]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca rosas, desayunos, placa Spotify, aniversario..."
            className="flex-1 bg-transparent text-base text-[#241B30] placeholder-[#5E546B]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            className="p-1.5 rounded-full text-[#5E546B] hover:bg-[#EFE8F8] hover:text-[#8A65B3] transition-colors"
            aria-label="Cerrar buscador"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 max-h-[65vh] overflow-y-auto">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5E546B] mb-3">
            {query.trim() ? `${results.length} resultados encontrados` : 'Sugerencias populares'}
          </p>

          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-[#5E546B] text-sm">
                No encontramos detalles con "{query}". Prueba buscando "rosas", "desayuno" o "box".
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {results.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleSelect(product.slug, product.id)}
                  className="w-full flex items-center gap-4 p-2.5 rounded-xl hover:bg-[#EFE8F8]/70 transition-colors text-left group"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-14 h-16 object-cover rounded-lg bg-[#EEEBF5] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[#241B30] truncate group-hover:text-[#8A65B3]">
                      {product.name}
                    </h4>
                    <p className="text-xs text-[#5E546B] truncate mt-0.5">{product.subtitle}</p>
                    <p className="text-sm font-bold text-[#8A65B3] mt-1">
                      {formatPEN(product.price)}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5E546B] group-hover:text-[#8A65B3] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
