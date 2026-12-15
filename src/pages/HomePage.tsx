import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarHeart,
  ChevronDown,
  Clock,
  Gift,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { FAQS, OCCASION_LINKS, REVIEWS } from '../data/products';

export const HomePage: React.FC = () => {
  const { activeProducts, categories } = useStore();
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const bestsellers = activeProducts.filter((p) => p.isBestseller).slice(0, 4);
  const displayBestsellers = bestsellers.length >= 4 ? bestsellers : activeProducts.slice(0, 4);

  const visualCategories = [
    ...categories
      .filter((c) => c.isActive)
      .slice(0, 4)
      .map((c) => ({
        label: c.shortLabel,
        to: `/catalogo?categoria=${c.slug}`,
        image: c.image,
      })),
    ...OCCASION_LINKS.map((o) => ({
      label: o.label,
      to: `/catalogo?ocasion=${o.slug}`,
      image: o.image,
    })),
  ];

  const steps = [
    {
      num: '01',
      title: 'Elige el detalle ideal',
      desc: 'Explora nuestro catálogo curado de boxes, desayunos, flores preservadas y joyas minimalistas.',
      icon: Gift,
    },
    {
      num: '02',
      title: 'Personalízalo con amor',
      desc: 'Agrega el nombre de quien recibe, fotos polaroid, canción de Spotify o tu mensaje para la tarjeta gratis.',
      icon: Sparkles,
    },
    {
      num: '03',
      title: 'Sorprende en la fecha exacta',
      desc: 'Programamos la entrega por distrito y rango horario en Lima. Te enviamos foto antes de salir.',
      icon: CalendarHeart,
    },
  ];

  return (
    <div>
      {/* 1. HERO BANNER CON PROFUNDIDAD 3D */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F7F6FA] via-[#EFE8F8]/65 to-[#EEEBF5] border-b border-[#E2DBF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 relative z-10">
              <span className="liquid-glass inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[#6B4791] text-xs font-bold tracking-[0.14em] uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Detalles que conectan corazones
              </span>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#241B30] leading-[1.06] tracking-tight">
                Haz que cada momento <span className="italic text-[#8A65B3]">juntos</span> sea
                inolvidable
              </h1>

              <p className="text-base sm:text-lg text-[#5E546B] leading-relaxed max-w-xl">
                Boxes personalizados, desayunos sorpresa, flores preservadas y regalos con
                dedicatoria entregados directo en su puerta en Lima.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/catalogo"
                  className="liquid-glass-cta inline-flex items-center gap-2 px-8 py-4 rounded-full text-white text-sm sm:text-base font-bold"
                >
                  Ver Catálogo
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <a
                  href="#arma-tu-detalle"
                  className="liquid-glass-btn inline-flex items-center gap-2 px-7 py-4 rounded-full text-[#241B30] text-sm sm:text-base font-bold"
                >
                  Armar mi Regalo
                </a>
              </div>

              {/* Micro-badges de confianza */}
              <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#D6C5EC]/70">
                <div className="liquid-glass flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold text-[#241B30]">
                  <span className="w-7 h-7 rounded-full bg-white/90 shadow-xs flex items-center justify-center text-[#8A65B3] shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                  </span>
                  <span>Entrega el mismo día</span>
                </div>
                <div className="liquid-glass flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold text-[#241B30]">
                  <span className="w-7 h-7 rounded-full bg-white/90 shadow-xs flex items-center justify-center text-[#8A65B3] shrink-0">
                    <HeartHandshake className="w-3.5 h-3.5" />
                  </span>
                  <span>Dedicatoria incluida</span>
                </div>
                <div className="liquid-glass flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold text-[#241B30]">
                  <span className="w-7 h-7 rounded-full bg-white/90 shadow-xs flex items-center justify-center text-[#8A65B3] shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </span>
                  <span>Yape, Plin & Tarjetas</span>
                </div>
              </div>
            </div>

            {/* Right 3D Framed Editorial Visual */}
            <div className="lg:col-span-6 relative">
              {/* Soft 3D Glow Backdrop */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-[#8A65B3]/25 via-[#B59AD6]/20 to-transparent rounded-[2.5rem] blur-2xl -z-10" />

              <div className="liquid-glass relative p-3 sm:p-4 rounded-[2rem]">
                <div className="relative aspect-[4/3] sm:aspect-[5/4] rounded-[1.5rem] overflow-hidden bg-[#EEEBF5]">
                  <img
                    src="https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=85"
                    alt="Box romántico Juntos con rosas, chocolates y tarjeta personalizada"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#241B30]/45 via-transparent to-transparent" />

                  {/* Floating 3D Seal Top-Right */}
                  <div className="hidden sm:flex flex-col items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-[#B59AD6] to-[#8A65B3] text-white shadow-[0_12px_25px_rgba(107,71,145,0.4)] border-2 border-white/80 absolute top-4 right-4 rotate-6 text-center p-2">
                    <span className="text-[9px] font-bold uppercase tracking-widest leading-tight">
                      Línea de
                    </span>
                    <span className="font-editorial text-lg font-bold leading-none my-0.5">
                      Amor
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-widest leading-tight">
                      Premium
                    </span>
                  </div>

                  {/* Floating Pill Bottom-Right (Liquid Glass) */}
                  <div className="absolute bottom-4 right-4 px-4 py-2 rounded-full bg-[#6B4791]/75 backdrop-blur-xl text-white text-xs font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_10px_25px_rgba(36,27,48,0.28)] flex items-center gap-2 border border-white/35">
                    <Truck className="w-3.5 h-3.5" />
                    Envíos a todo Lima y Callao
                  </div>
                </div>
              </div>

              {/* Floating 3D Liquid Glass Review Card */}
              <div className="hidden sm:flex items-center gap-3.5 liquid-glass p-4 rounded-2xl absolute -bottom-5 left-2 max-w-xs">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#EFE8F8] to-[#D6C5EC] text-[#6B4791] flex items-center justify-center shrink-0 font-editorial text-xl font-bold shadow-inner">
                  4.9★
                </div>
                <div>
                  <p className="text-xs font-bold text-[#241B30]">+1,200 parejas felices en Lima</p>
                  <p className="text-[11px] text-[#5E546B]">
                    Foto de confirmación antes de cada envío
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE RIBBON (Estilo boutique dinámico) */}
      <div className="bg-gradient-to-r from-[#B59AD6] via-[#8A65B3] to-[#B59AD6] text-white py-2.5 overflow-hidden border-b border-[#6B4791]/20 shadow-sm">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-bold tracking-[0.18em] uppercase">
          {[1, 2, 3, 4].map((i) => (
            <React.Fragment key={i}>
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" /> FLORES Y REGALOS PARA HOY
              </span>
              <span className="text-white/60">•</span>
              <span>DEDICATORIA IMPRESA GRATIS</span>
              <span className="text-white/60">•</span>
              <span>ENTREGAS PROGRAMADAS EN LIMA</span>
              <span className="text-white/60">•</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 2. NAVEGACIÓN VISUAL POR CATEGORÍAS (3D Tactile Circles) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A65B3] mb-1">
              Explora por estilo
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241B30]">
              Encuentra el detalle perfecto
            </h2>
          </div>
          <Link
            to="/catalogo"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#D6C5EC] text-xs font-bold text-[#8A65B3] hover:bg-[#EFE8F8] shadow-xs transition-colors"
          >
            Ver todo el catálogo <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {visualCategories.map((cat) => (
            <Link
              key={cat.label}
              to={cat.to}
              className="card-3d liquid-glass group flex flex-col items-center text-center gap-3 p-3.5 rounded-3xl"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-[#EFE8F8] group-hover:border-[#8A65B3] transition-colors bg-[#EEEBF5] shadow-md">
                <img
                  src={cat.image}
                  alt={cat.label}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <span className="text-xs sm:text-sm font-bold text-[#241B30] group-hover:text-[#8A65B3] leading-tight">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. LOS MÁS VENDIDOS */}
      <section className="bg-[#EEEBF5]/45 backdrop-blur-md border-y border-[#E2DBF0] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A65B3] mb-1">
                Los Más Vendidos
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241B30]">
                Favoritos para enamorar
              </h2>
            </div>
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8A65B3] hover:underline"
            >
              Explorar los 10 detalles <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {displayBestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. EXPERIENCIA "ARMA TU DETALLE" EN 3 PASOS */}
      <section id="arma-tu-detalle" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="liquid-glass-tint rounded-3xl p-6 sm:p-10 lg:p-14">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A65B3] mb-2">
              Experiencia Juntos
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241B30]">
              Arma tu detalle en 3 pasos simples
            </h2>
            <p className="text-sm sm:text-base text-[#5E546B] mt-2">
              Diseñamos cada paso para que comprar desde tu celular sea tan especial como entregar
              el regalo en persona.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isSelected = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`card-3d liquid-glass text-left p-6 rounded-2xl transition-all ${
                    isSelected ? 'ring-2 ring-[#8A65B3]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-editorial text-3xl font-semibold text-[#8A65B3]">
                      {step.num}
                    </span>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                        isSelected ? 'bg-[#8A65B3] text-white' : 'bg-[#EFE8F8] text-[#8A65B3]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#241B30] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#5E546B] leading-relaxed">{step.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#D6C5EC]">
            <p className="text-sm text-[#241B30] font-semibold">
              ¿Listo para sorprender hoy o programar una fecha especial?
            </p>
            <Link
              to="/catalogo?categoria=personalizados"
              className="liquid-glass-cta inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-sm font-bold"
            >
              Personalizar un Regalo Ahora <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. COLECCIÓN POR OCASIÓN (BENTO GRID ASIMÉTRICO) */}
      <section id="ocasiones" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A65B3] mb-1">
            Colección por Ocasión
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241B30]">
            Cada historia merece su propio gesto
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          <Link
            to="/catalogo?ocasion=aniversario"
            className="card-3d md:col-span-6 lg:col-span-5 relative group rounded-3xl overflow-hidden min-h-[280px] sm:min-h-[360px] bg-[#EEEBF5]"
          >
            <img
              src="https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80"
              alt="Aniversario y Mesario"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#241B30]/80 via-[#241B30]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#EFE8F8]">
                Celebrar su tiempo
              </span>
              <h3 className="font-editorial text-3xl font-semibold mt-1">
                Aniversario & Mesario
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-semibold mt-2 underline underline-offset-4">
                Ver detalles <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <div className="md:col-span-6 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <Link
              to="/catalogo?ocasion=cumpleanos"
              className="card-3d relative group rounded-3xl overflow-hidden min-h-[180px] bg-[#EEEBF5]"
            >
              <img
                src="https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80"
                alt="Cumpleaños de tu Pareja"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#241B30]/80 via-[#241B30]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <h3 className="font-editorial text-2xl font-semibold">Cumpleaños de tu Pareja</h3>
                <p className="text-xs text-white/85 mt-0.5">Desayunos y boxes festivos</p>
              </div>
            </Link>

            <Link
              to="/catalogo?ocasion=pedidas"
              className="card-3d relative group rounded-3xl overflow-hidden min-h-[180px] bg-[#EEEBF5]"
            >
              <img
                src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80"
                alt="Pedidas y Fechas Especiales"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#241B30]/80 via-[#241B30]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <h3 className="font-editorial text-2xl font-semibold">
                  Pedidas & Fechas Especiales
                </h3>
                <p className="text-xs text-white/85 mt-0.5">Rosas preservadas y joyas 18k</p>
              </div>
            </Link>

            <Link
              to="/catalogo?ocasion=porque-si"
              className="card-3d sm:col-span-2 relative group rounded-3xl overflow-hidden min-h-[165px] bg-[#EEEBF5]"
            >
              <img
                src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1000&q=80"
                alt="Detalles Porque Sí"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#241B30]/80 via-[#241B30]/40 to-transparent" />
              <div className="absolute inset-y-0 left-6 flex flex-col justify-center text-white max-w-md">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#EFE8F8]">
                  Espontáneos
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold mt-1">
                  Detalles "Porque Sí"
                </h3>
                <p className="text-xs sm:text-sm text-white/85 mt-1">
                  No hace falta una fecha en el calendario para recordarle que piensas en él o ella.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. PRUEBA SOCIAL */}
      <section className="bg-[#EEEBF5]/45 backdrop-blur-md border-y border-[#E2DBF0] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A65B3] mb-1">
              Reseñas Verificadas
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241B30]">
              Historias de parejas felices
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((rev) => (
              <article
                key={rev.id}
                className="card-3d liquid-glass rounded-3xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#EEEBF5] overflow-hidden">
                  <img
                    src={rev.image}
                    alt={`Entrega de ${rev.productName}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#B59AD6] text-[#B59AD6]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#241B30] leading-relaxed italic flex-1">
                    “{rev.comment}”
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#E8E2F3] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#241B30]">{rev.buyerName}</p>
                      <p className="text-[#5E546B]">{rev.district}</p>
                    </div>
                    <span className="text-[#5E546B]">{rev.date}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PREGUNTAS FRECUENTES */}
      <section id="preguntas" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A65B3] mb-1">
            Resolvemos tus dudas
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241B30]">
            Preguntas Frecuentes
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.question}
                className="liquid-glass rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-sm sm:text-base text-[#241B30] hover:text-[#8A65B3] transition-colors"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#8A65B3] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#5E546B] leading-relaxed border-t border-[#E8E2F3] pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
