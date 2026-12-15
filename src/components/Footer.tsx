import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/format';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#EEEBF5] border-t border-[#DCD3EC] text-[#241B30] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center">
              <div className="h-12 px-3 py-1.5 rounded-2xl bg-gradient-to-br from-[#8A65B3] to-[#6B4791] shadow-sm flex items-center justify-center">
                <img
                  src={`${import.meta.env.BASE_URL}images/logo-juntos.png`}
                  alt="Juntos Logo"
                  className="h-10 w-auto object-contain"
                />
              </div>
            </Link>
            <p className="text-sm text-[#5E546B] leading-relaxed">
              Boutique limeña de detalles románticos y regalos personalizados. Diseñamos cajas,
              desayunos y recuerdos con estética contemporánea y entrega puntual.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={buildWhatsAppUrl('Hola Juntos 💌, tengo una consulta.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#D6C5EC] text-xs font-semibold hover:text-[#8A65B3] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#8A65B3]" />
                WhatsApp
              </a>
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#D6C5EC] text-xs font-semibold hover:text-[#8A65B3] transition-colors"
              >
                <Heart className="w-3.5 h-3.5 text-[#8A65B3]" />
                @juntos.pe
              </a>
            </div>
          </div>

          {/* Categorías */}
          <div>
            <h3 className="font-editorial text-xl font-semibold mb-4">Categorías</h3>
            <ul className="space-y-2.5 text-sm text-[#5E546B]">
              <li>
                <Link to="/catalogo?categoria=boxes" className="hover:text-[#8A65B3]">
                  Boxes Románticos
                </Link>
              </li>
              <li>
                <Link to="/catalogo?categoria=desayunos" className="hover:text-[#8A65B3]">
                  Desayunos Sorpresa
                </Link>
              </li>
              <li>
                <Link to="/catalogo?categoria=flores" className="hover:text-[#8A65B3]">
                  Flores & Rosas
                </Link>
              </li>
              <li>
                <Link to="/catalogo?categoria=personalizados" className="hover:text-[#8A65B3]">
                  Regalos Personalizados
                </Link>
              </li>
              <li>
                <Link to="/catalogo?categoria=joyas" className="hover:text-[#8A65B3]">
                  Joyas & Accesorios
                </Link>
              </li>
            </ul>
          </div>

          {/* Información */}
          <div>
            <h3 className="font-editorial text-xl font-semibold mb-4">Sobre Juntos</h3>
            <ul className="space-y-2.5 text-sm text-[#5E546B]">
              <li>
                <Link to="/nosotros" className="hover:text-[#8A65B3]">
                  Nuestra Historia
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-[#8A65B3]">
                  Cobertura y Tarifas en Lima
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-[#8A65B3]">
                  Pedidos Corporativos
                </Link>
              </li>
              <li>
                <Link to="/#preguntas" className="hover:text-[#8A65B3]">
                  Preguntas Frecuentes
                </Link>
              </li>
            </ul>
          </div>

          {/* Entrega y Pagos */}
          <div className="space-y-4">
            <h3 className="font-editorial text-xl font-semibold">Entregas y Pagos</h3>
            <div className="flex items-start gap-2.5 text-sm text-[#5E546B]">
              <MapPin className="w-4 h-4 text-[#8A65B3] shrink-0 mt-0.5" />
              <span>
                Reparto programado en Lima Metropolitana. Lun a Dom de 7:30 am a 9:00 pm.
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-[#5E546B]">
              <ShieldCheck className="w-4 h-4 text-[#8A65B3] shrink-0 mt-0.5" />
              <span>Compra 100% segura en Soles (S/).</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['Yape', 'Plin', 'Visa', 'Mastercard', 'BCP'].map((pay) => (
                <span
                  key={pay}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#D6C5EC] text-[11px] font-semibold text-[#241B30]"
                >
                  {pay}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#D6C5EC] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5E546B]">
          <p>© {new Date().getFullYear()} Juntos Perú — Detalles que conectan corazones.</p>
          <div className="flex items-center gap-4">
            <span>Hecho con dedicación artesanal en Lima, Perú.</span>
            <Link
              to="/admin"
              className="text-[#5E546B]/80 hover:text-[#8A65B3] underline underline-offset-4 transition-colors"
            >
              Administración
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
