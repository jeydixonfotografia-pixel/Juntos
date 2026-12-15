import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Leaf, Sparkles } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Hero Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EFE8F8] text-[#8A65B3] text-xs font-bold uppercase tracking-widest">
            Nuestra Historia
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241B30] leading-tight">
            Creemos en los detalles que se sienten sinceros, cálidos y{' '}
            <span className="italic text-[#8A65B3]">memorables</span>
          </h1>
          <p className="text-base text-[#5E546B] leading-relaxed">
            <strong>Juntos</strong> nació en Lima con el propósito de transformar la forma en que
            las parejas celebran su historia. Queríamos alejarnos de los arreglos recargados y
            ofrecer una boutique contemporánea donde cada caja, desayuno o joya se arma a mano, con
            materiales nobles y un mensaje pensado exclusivamente para quien lo recibe.
          </p>
          <p className="text-base text-[#5E546B] leading-relaxed">
            Desde el papel algodón de nuestras tarjetas hasta la puntualidad de nuestros
            repartidores, cuidamos cada paso como si el regalo fuera nuestro.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-semibold transition-colors"
            >
              Explorar Catálogo <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contacto"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#EEEBF5] hover:bg-[#E2DBF0] text-[#241B30] text-sm font-semibold transition-colors"
            >
              Ver Cobertura en Lima
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-[#EEEBF5] border border-[#E2DBF0] shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1000&q=80"
              alt="Taller artesanal Juntos en Lima"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-7 rounded-3xl bg-[#EFE8F8] border border-[#D6C5EC] space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-white text-[#8A65B3] flex items-center justify-center">
            <Leaf className="w-5 h-5" />
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
            Empaques Eco-Amigables
          </h2>
          <p className="text-sm text-[#5E546B] leading-relaxed">
            Usamos cajas rígidas reutilizables, madera de pino certificada, papel algodón y cero
            plásticos de un solo uso innecesarios.
          </p>
        </div>

        <div className="p-7 rounded-3xl bg-[#EEEBF5] border border-[#DCD3EC] space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-white text-[#8A65B3] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
            Atención Artesanal
          </h2>
          <p className="text-sm text-[#5E546B] leading-relaxed">
            Cada pedido es armado al momento y fotografiado antes de salir para que apruebes la
            presentación y tu dedicatoria.
          </p>
        </div>

        <div className="p-7 rounded-3xl bg-[#EFE8F8] border border-[#D6C5EC] space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-white text-[#8A65B3] flex items-center justify-center">
            <Heart className="w-5 h-5" />
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
            Puntualidad Garantizada
          </h2>
          <p className="text-sm text-[#5E546B] leading-relaxed">
            Coordinamos entregas en 3 turnos diarios en Lima Metropolitana para que tu sorpresa
            llegue en el instante perfecto.
          </p>
        </div>
      </div>
    </div>
  );
};
