import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, MapPin, MessageCircle, Search } from 'lucide-react';
import { LIMA_DISTRICTS } from '../data/products';
import { buildWhatsAppUrl, formatPEN } from '../utils/format';

export const ContactPage: React.FC = () => {
  const [districtQuery, setDistrictQuery] = useState('');
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const filteredDistricts = useMemo(() => {
    const q = districtQuery.trim().toLowerCase();
    if (!q) return LIMA_DISTRICTS;
    return LIMA_DISTRICTS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.zone.toLowerCase().includes(q)
    );
  }, [districtQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="max-w-2xl">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#EFE8F8] text-[#8A65B3] text-xs font-bold uppercase tracking-widest mb-3">
          Contacto & Cobertura
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241B30]">
          Estamos aquí para ayudarte a sorprender
        </h1>
        <p className="text-sm sm:text-base text-[#5E546B] mt-2">
          Consulta nuestras tarifas de reparto por distrito en Lima o escríbenos para pedidos
          especiales y corporativos.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Coverage Table */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2DBF0] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#241B30]">
                Distritos de Reparto en Lima
              </h2>
              <p className="text-xs text-[#5E546B] mt-0.5">
                Entregas de Lunes a Domingo (8:00 am – 9:00 pm)
              </p>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-[#5E546B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={districtQuery}
                onChange={(e) => setDistrictQuery(e.target.value)}
                placeholder="Buscar distrito..."
                className="pl-9 pr-3.5 py-2 rounded-xl border border-[#D6C5EC] text-sm focus:outline-none focus:border-[#8A65B3] w-full sm:w-52"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2DBF0] text-xs uppercase tracking-wider text-[#5E546B]">
                  <th className="py-3 pr-4">Distrito</th>
                  <th className="py-3 pr-4">Zona</th>
                  <th className="py-3 pr-4">Cierre mismo día</th>
                  <th className="py-3 text-right">Tarifa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2F3]">
                {filteredDistricts.map((d) => (
                  <tr key={d.name} className="hover:bg-[#EFE8F8]/40">
                    <td className="py-3 pr-4 font-semibold text-[#241B30]">{d.name}</td>
                    <td className="py-3 pr-4 text-xs text-[#5E546B]">{d.zone}</td>
                    <td className="py-3 pr-4 text-xs text-[#5E546B]">{d.sameDayCutoff}</td>
                    <td className="py-3 text-right font-bold text-[#8A65B3]">
                      {formatPEN(d.fee)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Contact Form & Hours */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#EEEBF5] rounded-3xl border border-[#DCD3EC] p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold text-[#241B30]">
              Horarios de Atención
            </h3>
            <div className="space-y-2.5 text-sm text-[#5E546B]">
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#8A65B3]" />
                <span>Lunes a Sábado: 8:00 am – 8:00 pm</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#8A65B3]" />
                <span>Domingos y Feriados: 8:00 am – 3:00 pm</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#8A65B3]" />
                <span>Taller central en Miraflores, Lima</span>
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                'Hola Juntos 💌, necesito cotizar un pedido especial o corporativo.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chatear directo por WhatsApp
            </a>
          </div>

          <div className="bg-white rounded-3xl border border-[#E2DBF0] p-6 sm:p-7">
            <h3 className="font-editorial text-2xl font-semibold text-[#241B30] mb-1">
              Pedidos Especiales o Corporativos
            </h3>
            <p className="text-xs text-[#5E546B] mb-4">
              ¿Planeas una pedida de mano o regalos para tu equipo? Cuéntanos tu idea.
            </p>

            {sent ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#8A65B3] mx-auto" />
                <p className="font-semibold text-[#241B30]">¡Mensaje enviado con éxito!</p>
                <p className="text-xs text-[#5E546B]">
                  Te responderemos muy pronto a {email} o por WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="text-xs font-semibold text-[#8A65B3] underline"
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre o empresa *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] text-sm focus:outline-none focus:border-[#8A65B3]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo electrónico *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] text-sm focus:outline-none focus:border-[#8A65B3]"
                />
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Cuéntanos qué fecha necesitas y qué detalle imaginas..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] text-sm focus:outline-none focus:border-[#8A65B3] resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#241B30] hover:bg-[#8A65B3] text-white text-sm font-semibold transition-colors"
                >
                  Enviar Consulta
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
