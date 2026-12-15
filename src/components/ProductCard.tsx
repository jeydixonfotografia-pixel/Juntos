import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { formatPEN } from '../utils/format';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { trackProductClick } = useStore();

  return (
    <article className="card-3d liquid-glass group flex flex-col rounded-3xl overflow-hidden">
      <Link
        to={`/producto/${product.slug}`}
        onClick={() => trackProductClick(product.id)}
        className="relative aspect-[4/5] w-full overflow-hidden bg-gradient-to-b from-[#EFE8F8]/40 to-[#EEEBF5]/40 p-2.5 pb-0"
      >
        <div className="w-full h-full rounded-2xl overflow-hidden shadow-inner relative">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#241B30]/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {product.badge && (
          <span
            className={`absolute top-5 left-5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide shadow-md ${
              product.badge === '-15%'
                ? 'bg-[#8A65B3]/90 backdrop-blur-md text-white border border-white/30'
                : 'liquid-glass text-[#241B30]'
            }`}
          >
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="inline-flex items-center gap-1 text-xs font-medium text-[#5E546B]">
            <Star className="w-3.5 h-3.5 fill-[#B59AD6] text-[#B59AD6]" />
            <span className="text-[#241B30] font-bold">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </div>
          {product.isCustomizable && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A65B3] bg-[#EFE8F8] px-2 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3" />
              Dedicatoria
            </span>
          )}
        </div>

        <Link to={`/producto/${product.slug}`} className="group-hover:text-[#8A65B3] transition-colors">
          <h3 className="font-sans text-sm sm:text-base font-bold text-[#241B30] line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-[#5E546B] line-clamp-2 mt-1 mb-3">{product.subtitle}</p>

        <div className="mt-auto pt-3 border-t border-[#E8E2F3] flex flex-col gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg sm:text-xl font-extrabold text-[#8A65B3]">
              {formatPEN(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#5E546B] line-through">
                {formatPEN(product.originalPrice)}
              </span>
            )}
          </div>

          <Link
            to={`/producto/${product.slug}`}
            className="liquid-glass-btn w-full py-2.5 px-3 rounded-xl text-[#6B4791] hover:bg-[#8A65B3] hover:text-white hover:border-[#6B4791] text-xs sm:text-sm font-bold text-center"
          >
            Personalizar y Agregar
          </Link>
        </div>
      </div>
    </article>
  );
};
