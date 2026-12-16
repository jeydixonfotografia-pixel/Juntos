import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  Clock,
  Heart,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { PRODUCT_EXTRAS } from '../data/products';
import type { DeliverySlot, ProductExtra } from '../types/store';
import {
  buildWhatsAppUrl,
  formatPEN,
  getTodayDateISO,
  getTomorrowDateISO,
} from '../utils/format';

const DELIVERY_SLOTS: DeliverySlot[] = [
  'Mañana (8:00 am - 12:00 pm)',
  'Tarde (1:00 pm - 5:00 pm)',
  'Noche (6:00 pm - 9:00 pm)',
];

const GALLERY_LABELS = ['Detalle abierto', 'Vista floral / interior', 'Empaque boutique', 'Tarjeta dedicatoria'];

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { activeProducts, products, trackAddToCart } = useStore();

  const product =
    activeProducts.find((p) => p.slug === slug) ||
    products.find((p) => p.slug === slug) ||
    activeProducts[0] ||
    products[0];

  const [selectedImage, setSelectedImage] = useState(0);
  const [recipientName, setRecipientName] = useState('');
  const [dedicationMessage, setDedicationMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowDateISO());
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot>(DELIVERY_SLOTS[0]);
  const [selectedExtras, setSelectedExtras] = useState<ProductExtra[]>([]);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedImage(0);
    setSelectedExtras([]);
    setValidationError('');
  }, [slug]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-[#241B30]">
          Producto no disponible
        </h1>
        <Link
          to="/catalogo"
          className="inline-block px-6 py-3 rounded-full bg-[#8A65B3] text-white text-sm font-bold"
        >
          Volver al Catálogo
        </Link>
      </div>
    );
  }

  const safeImageIndex = Math.min(selectedImage, Math.max(product.images.length - 1, 0));
  const isOutOfStock = product.stock <= 0;

  const toggleExtra = (extra: ProductExtra) => {
    setSelectedExtras((prev) =>
      prev.some((e) => e.id === extra.id)
        ? prev.filter((e) => e.id !== extra.id)
        : [...prev, extra]
    );
  };

  const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price, 0);
  const totalPrice = product.price + extrasTotal;

  const handleAddToCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim()) {
      setValidationError('Por favor ingresa el nombre de quien recibe el detalle.');
      return;
    }
    setValidationError('');
    trackAddToCart(product.id);
    addToCart({
      product,
      quantity: 1,
      recipientName,
      dedicationMessage,
      deliveryDate,
      deliverySlot,
      selectedExtras,
    });
  };

  const whatsappSummary = `Hola Juntos 💌, quiero pedir:\n• Producto: ${product.name}\n• Total: ${formatPEN(totalPrice)}\n• Para: ${recipientName || 'Por definir'}\n• Dedicatoria: "${dedicationMessage || 'Sin mensaje aún'}"\n• Fecha de entrega: ${deliveryDate} (${deliverySlot})${
    selectedExtras.length > 0
      ? `\n• Extras: ${selectedExtras.map((e) => `${e.name} (+S/ ${e.price})`).join(', ')}`
      : ''
  }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#5E546B] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#8A65B3]">
          Inicio
        </Link>
        <span>/</span>
        <Link to="/catalogo" className="hover:text-[#8A65B3]">
          Catálogo
        </Link>
        <span>/</span>
        <span className="text-[#241B30] font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* LEFT COLUMN: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-[#EEEBF5] border border-[#E2DBF0]">
            <img
              src={product.images[safeImageIndex]}
              alt={`${product.name} - ${GALLERY_LABELS[safeImageIndex] || `Vista ${safeImageIndex + 1}`}`}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-[#F7F6FA]/95 text-[#241B30] text-xs font-semibold shadow-xs border border-[#E2DBF0]">
                {product.badge}
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <>
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`group relative aspect-square rounded-2xl overflow-hidden border-2 transition-all bg-[#EEEBF5] ${
                      safeImageIndex === idx
                        ? 'border-[#8A65B3] shadow-sm'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={GALLERY_LABELS[idx] || `Miniatura ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              <p className="text-xs text-center text-[#5E546B]">
                Vista actual:{' '}
                <strong className="text-[#241B30]">
                  {GALLERY_LABELS[safeImageIndex] || `Vista ${safeImageIndex + 1}`}
                </strong>
              </p>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Gift Configurator (Liquid Glass) */}
        <div className="lg:col-span-6">
          <div className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#241B30]">
                  <Star className="w-4 h-4 fill-[#B59AD6] text-[#B59AD6]" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-[#5E546B] font-normal">
                    ({product.reviewCount} reseñas verificadas)
                  </span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    isOutOfStock
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-[#EFE8F8] text-[#8A65B3]'
                  }`}
                >
                  {isOutOfStock ? 'Agotado temporalmente' : `Stock disponible: ${product.stock}`}
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241B30] leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-[#5E546B] mt-2 leading-relaxed">{product.description}</p>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-3xl font-bold text-[#8A65B3]">{formatPEN(totalPrice)}</span>
                {product.originalPrice && (
                  <span className="text-base text-[#5E546B] line-through">
                    {formatPEN(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Includes List */}
            <div className="bg-[#EEEBF5] rounded-2xl p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#241B30]">
                ¿Qué incluye este detalle?
              </p>
              <ul className="space-y-1.5">
                {product.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-[#241B30]">
                    <Check className="w-4 h-4 text-[#8A65B3] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Personalization Form */}
            <form onSubmit={handleAddToCart} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1.5">
                  Nombre de quien recibe *
                </label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Ej. Valeria Sofía"
                  className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#241B30]">
                    Mensaje para la tarjeta dedicatoria (Gratis)
                  </label>
                  <span className="text-[11px] text-[#5E546B]">
                    {dedicationMessage.length}/200
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={200}
                  value={dedicationMessage}
                  onChange={(e) => setDedicationMessage(e.target.value)}
                  placeholder="Escribe aquí tu mensaje especial. Nosotros lo imprimimos en papel algodón con sobre sellado..."
                  className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1.5">
                    Fecha de entrega *
                  </label>
                  <input
                    type="date"
                    required
                    min={getTodayDateISO()}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1.5">
                    Turno de entrega *
                  </label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value as DeliverySlot)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional Extras */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#241B30] mb-2">
                  Hazlo aún más especial (Extras opcionales)
                </p>
                <div className="space-y-2">
                  {PRODUCT_EXTRAS.map((extra) => {
                    const checked = selectedExtras.some((e) => e.id === extra.id);
                    return (
                      <label
                        key={extra.id}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#8A65B3] bg-[#EFE8F8]/70'
                            : 'border-[#E2DBF0] bg-[#F7F6FA] hover:bg-[#EEEBF5]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleExtra(extra)}
                            className="w-4 h-4 accent-[#8A65B3] rounded"
                          />
                          <span className="text-sm font-medium text-[#241B30]">{extra.name}</span>
                        </div>
                        <span className="text-xs font-bold text-[#8A65B3]">
                          +{formatPEN(extra.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {validationError && (
                <p className="text-xs font-semibold text-[#8A65B3] bg-[#EFE8F8] px-3 py-2 rounded-lg">
                  {validationError}
                </p>
              )}

              {/* Action Buttons */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  disabled={isOutOfStock}
                  className="liquid-glass-cta w-full py-4 px-6 rounded-xl text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {isOutOfStock
                    ? 'Producto Agotado'
                    : `Agregar al Carrito • ${formatPEN(totalPrice)}`}
                </button>

                <a
                  href={buildWhatsAppUrl(whatsappSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-btn w-full py-3.5 px-6 rounded-xl text-[#241B30] text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#8A65B3]" />
                  Pedir y coordinar por WhatsApp
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-[11px] text-[#5E546B]">
                <span className="inline-flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-[#8A65B3]" /> Tarjeta gratis incluida
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#8A65B3]" /> Foto previa antes del envío
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8A65B3]" /> Yape, Plin & Tarjetas
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
