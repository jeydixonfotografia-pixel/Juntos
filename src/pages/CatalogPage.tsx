import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import type { CategorySlug, OccasionSlug } from '../types/store';

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'newest';

const OCCASION_LABELS: Record<OccasionSlug, string> = {
  aniversario: 'Aniversario & Mesario',
  cumpleanos: 'Cumpleaños de tu Pareja',
  pedidas: 'Pedidas & Fechas Especiales',
  'porque-si': 'Detalles "Porque Sí"',
  'para-el': 'Regalos Para Él',
  'para-ella': 'Regalos Para Ella',
};

export const CatalogPage: React.FC = () => {
  const { activeProducts, categories, occasions } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('categoria') as CategorySlug) || 'todos';
  const occasionParam = searchParams.get('ocasion') as OccasionSlug | null;

  const catalogMaxPrice = useMemo(() => {
    const highest = activeProducts.reduce((max, p) => Math.max(max, p.price), 220);
    return Math.max(250, Math.ceil(highest / 10) * 10);
  }, [activeProducts]);

  const [maxPrice, setMaxPrice] = useState<number>(catalogMaxPrice);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number>(catalogMaxPrice);
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  useEffect(() => {
    setMaxPrice((prev) => (prev < catalogMaxPrice ? catalogMaxPrice : prev));
    setAppliedMaxPrice((prev) => (prev < catalogMaxPrice ? catalogMaxPrice : prev));
  }, [catalogMaxPrice]);

  const activeCategory: string = initialCat;

  const setCategory = (cat: string) => {
    const next = new URLSearchParams(searchParams);
    if (cat === 'todos') {
      next.delete('categoria');
    } else {
      next.set('categoria', cat);
    }
    next.delete('ocasion');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setMaxPrice(catalogMaxPrice);
    setAppliedMaxPrice(catalogMaxPrice);
    setSortBy('popular');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    let list = [...activeProducts];

    if (activeCategory !== 'todos') {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (occasionParam) {
      list = list.filter((p) => p.occasions.includes(occasionParam));
    }

    list = list.filter((p) => p.price <= appliedMaxPrice);

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      // Keep Supabase newest-first order
    } else {
      list.sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return list;
  }, [activeProducts, activeCategory, occasionParam, appliedMaxPrice, sortBy]);

  const pageTitle = occasionParam
    ? occasions.find((o) => o.slug === occasionParam)?.label ||
      OCCASION_LABELS[occasionParam] ||
      'Colección Especial'
    : activeCategory === 'todos'
      ? 'Detalles & Regalos para Enamorar'
      : categories.find((c) => c.slug === activeCategory)?.label || 'Catálogo';

  return (
    <div className="pb-16">
      {/* Gradient Rounded Header Banner (estilo boutique) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#6B4791] via-[#8A65B3] to-[#B59AD6] text-white px-6 sm:px-10 py-10 sm:py-14 shadow-[0_18px_40px_-12px_rgba(107,71,145,0.35)]">
          <nav className="text-[11px] sm:text-xs uppercase tracking-[0.14em] text-white/80 mb-3 flex items-center gap-2 font-semibold">
            <Link to="/" className="hover:text-white">
              Inicio
            </Link>
            <span>/</span>
            <Link to="/catalogo" className="hover:text-white">
              Catálogo
            </Link>
            {activeCategory !== 'todos' && (
              <>
                <span>/</span>
                <span className="text-white">{pageTitle}</span>
              </>
            )}
          </nav>

          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight uppercase">
            {pageTitle}
          </h1>
          <p className="text-sm text-white/90 mt-2 max-w-xl">
            Cada detalle incluye tarjeta personalizada impresa, empaque boutique y entrega
            programada en Lima.
          </p>
        </div>
      </div>

      {/* Main Content: Left Sidebar + Right Product Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT SIDEBAR: Price Range + Category Filter (Liquid Glass) */}
          <aside className="liquid-glass lg:col-span-3 rounded-3xl p-6 space-y-6">
            {/* Price Range */}
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#241B30] mb-3">
                Filtrar por precio
              </h2>
              <input
                type="range"
                min={50}
                max={catalogMaxPrice}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#8A65B3] cursor-pointer"
              />
              <div className="flex items-center justify-between text-xs font-bold text-[#241B30] mt-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#EEEBF5]">S/ 50</span>
                <span className="px-2.5 py-1 rounded-lg bg-[#EFE8F8] text-[#8A65B3]">
                  Hasta S/ {maxPrice}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setAppliedMaxPrice(maxPrice)}
                  className="liquid-glass-cta flex-1 py-2.5 px-3 rounded-xl text-white text-xs font-bold uppercase tracking-wider"
                >
                  Aplicar Filtros
                </button>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-3 py-2.5 rounded-xl text-xs font-semibold text-[#5E546B] hover:text-[#8A65B3] hover:bg-[#EFE8F8] transition-colors"
                >
                  Limpiar
                </button>
              </div>
            </div>

            <hr className="border-[#E8E2F3]" />

            {/* Categories List */}
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#241B30] mb-3">
                Filtrar por categorías
              </h2>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setCategory('todos')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition-colors ${
                      activeCategory === 'todos' && !occasionParam
                        ? 'bg-[#EFE8F8] text-[#8A65B3] font-bold'
                        : 'text-[#241B30] hover:bg-[#EEEBF5]'
                    }`}
                  >
                    <span>Todos los detalles</span>
                    <span className="text-xs text-[#5E546B]">{activeProducts.length}</span>
                  </button>
                </li>
                {categories
                  .filter((c) => c.isActive)
                  .map((cat) => {
                    const count = activeProducts.filter((p) => p.category === cat.slug).length;
                  return (
                    <li key={cat.slug}>
                      <button
                        type="button"
                        onClick={() => setCategory(cat.slug)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition-colors ${
                          activeCategory === cat.slug
                            ? 'bg-[#EFE8F8] text-[#8A65B3] font-bold'
                            : 'text-[#241B30] hover:bg-[#EEEBF5]'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span className="text-xs text-[#5E546B]">{count}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* RIGHT COLUMN: Sort Bar + 3D Product Grid */}
          <div className="lg:col-span-9 space-y-6">
            {/* Top Results & Sort Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-5 py-3.5 rounded-2xl border border-[#E2DBF0] shadow-xs">
              <p className="text-xs sm:text-sm text-[#5E546B]">
                Mostrando{' '}
                <strong className="text-[#241B30]">
                  {filteredProducts.length === 0 ? '0' : `1 – ${filteredProducts.length}`}
                </strong>{' '}
                de <strong className="text-[#241B30]">{filteredProducts.length}</strong> resultados
              </p>

              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-4 h-4 text-[#8A65B3]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Ordenar por"
                  className="px-3.5 py-2 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-xs sm:text-sm font-semibold text-[#241B30] focus:outline-none focus:border-[#8A65B3]"
                >
                  <option value="popular">Orden: Más populares</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                  <option value="newest">Novedades</option>
                </select>
              </div>
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center bg-[#EEEBF5] rounded-3xl border border-[#E2DBF0]">
                <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
                  No hay detalles en este rango de precio
                </h2>
                <p className="text-sm text-[#5E546B] mt-1 mb-4">
                  Prueba ampliando el límite de precio o limpiando los filtros.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="btn-3d px-6 py-2.5 rounded-full bg-[#8A65B3] text-white text-sm font-bold"
                >
                  Ver todo el catálogo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
