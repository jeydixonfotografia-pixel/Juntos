import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { LIMA_DISTRICTS } from '../data/products';
import { buildWhatsAppUrl, formatPEN } from '../utils/format';

type CheckoutStep = 'cart' | 'checkout' | 'success';
type PaymentMethod = 'Yape' | 'Plin' | 'Tarjeta' | 'WhatsApp';

export const CartDrawer: React.FC = () => {
  const { items, isCartOpen, closeCart, updateQuantity, removeFromCart, clearCart, subtotal } =
    useCart();
  const { createOrder, currentCustomer } = useStore();

  const [step, setStep] = useState<CheckoutStep>('cart');
  const [senderName, setSenderName] = useState(currentCustomer?.name || '');
  const [senderPhone, setSenderPhone] = useState(currentCustomer?.phone || '');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [address, setAddress] = useState('');
  const [districtName, setDistrictName] = useState(LIMA_DISTRICTS[0].name);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Yape');
  const [orderCode, setOrderCode] = useState('');

  // Keep sender fields synced when customer logs in/out
  useEffect(() => {
    if (currentCustomer) {
      setSenderName(currentCustomer.name);
      setSenderPhone(currentCustomer.phone);
    }
  }, [currentCustomer]);

  // Reset checkout step if cart is emptied while in checkout
  useEffect(() => {
    if (items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [items.length, step]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (step === 'success') setStep('cart');
        closeCart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, step, closeCart]);

  if (!isCartOpen) return null;

  const selectedDistrict =
    LIMA_DISTRICTS.find((d) => d.name === districtName) || LIMA_DISTRICTS[0];
  const deliveryFee = items.length > 0 ? selectedDistrict.fee : 0;
  const grandTotal = subtotal + deliveryFee;

  const handleClose = () => {
    if (step === 'success') {
      setStep('cart');
    }
    closeCart();
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const generatedCode = createOrder({
      customerEmail: currentCustomer?.email,
      senderName,
      senderPhone,
      recipientPhone,
      district: districtName,
      address,
      deliveryFee,
      subtotal,
      total: grandTotal,
      paymentMethod,
      items: items.map((it) => ({
        productId: it.product.id,
        productName: it.product.name,
        productImage: it.product.images[0],
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        recipientName: it.recipientName,
        dedicationMessage: it.dedicationMessage,
        deliveryDate: it.deliveryDate,
        deliverySlot: it.deliverySlot,
        extras: it.selectedExtras.map((ex) => `${ex.name} (+S/ ${ex.price})`),
      })),
    });
    setOrderCode(generatedCode);
    setStep('success');
    clearCart();
  };

  const buildOrderWhatsAppMessage = () => {
    const summary = items
      .map(
        (it) =>
          `• ${it.quantity}x ${it.product.name} (${formatPEN(it.unitPrice * it.quantity)}) | Para: ${it.recipientName} | Fecha: ${it.deliveryDate} (${it.deliverySlot})`
      )
      .join('\n');
    return `Hola Juntos 💌, quiero confirmar mi pedido:\n${summary}\nDistrito: ${districtName} (${formatPEN(deliveryFee)})\nTotal: ${formatPEN(grandTotal)}\nMétodo de pago: ${paymentMethod}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#241B30]/45 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={handleClose} />

      <aside className="relative z-10 w-full max-w-md bg-[#F7F6FA] h-full flex flex-col shadow-2xl border-l border-[#E2DBF0]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2DBF0] bg-white">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="p-1.5 -ml-1.5 rounded-full hover:bg-[#EFE8F8] text-[#241B30]"
                aria-label="Volver al carrito"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <ShoppingBag className="w-5 h-5 text-[#8A65B3]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
              {step === 'cart' && 'Tu Carrito'}
              {step === 'checkout' && 'Finalizar Pedido'}
              {step === 'success' && '¡Pedido Recibido!'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full text-[#5E546B] hover:bg-[#EFE8F8] hover:text-[#8A65B3] transition-colors"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === 'success' ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EFE8F8] text-[#8A65B3] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#EEEBF5] text-xs font-semibold text-[#8A65B3]">
                Orden #{orderCode}
              </span>
              <h3 className="font-editorial text-3xl font-semibold text-[#241B30]">
                ¡Gracias por elegir Juntos, {senderName || 'cómplice'}!
              </h3>
              <p className="text-sm text-[#5E546B] leading-relaxed">
                Hemos registrado tu detalle para entrega en <strong>{districtName}</strong> con pago
                vía <strong>{paymentMethod}</strong>. Te contactaremos al{' '}
                <strong>{senderPhone}</strong> para enviarte la foto previa antes del despacho.
              </p>

              <div className="pt-4 space-y-2.5">
                <a
                  href={buildWhatsAppUrl(
                    `Hola Juntos 💌, acabo de registrar mi pedido #${orderCode} a nombre de ${senderName} para ${districtName}. ¡Aquí les envío mis fotos o comprobante de ${paymentMethod}!`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar fotos / comprobante por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#EEEBF5] text-[#241B30] text-sm font-medium hover:bg-[#E2DBF0] transition-colors"
                >
                  Seguir explorando
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EFE8F8] text-[#8A65B3] flex items-center justify-center mx-auto">
                <Heart className="w-7 h-7" />
              </div>
              <h3 className="font-editorial text-2xl font-semibold text-[#241B30]">
                Tu carrito está esperando un detalle
              </h3>
              <p className="text-sm text-[#5E546B] max-w-xs mx-auto">
                Explora nuestros boxes románticos, desayunos sorpresa y regalos personalizados con
                dedicatoria gratis.
              </p>
              <Link
                to="/catalogo"
                onClick={handleClose}
                className="inline-block px-6 py-3 rounded-full bg-[#8A65B3] text-white text-sm font-semibold hover:bg-[#6B4791] transition-colors"
              >
                Ver Catálogo
              </Link>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="p-3.5 rounded-2xl bg-white border border-[#E2DBF0] space-y-3"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-20 h-24 object-cover rounded-xl bg-[#EEEBF5] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/producto/${item.product.slug}`}
                          onClick={handleClose}
                          className="text-sm font-semibold text-[#241B30] hover:text-[#8A65B3] line-clamp-2"
                        >
                          {item.product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="text-[#5E546B] hover:text-[#8A65B3] p-1"
                          aria-label="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-[#8A65B3] mt-1">
                        {formatPEN(item.unitPrice * item.quantity)}
                      </p>

                      <div className="flex items-center gap-2 mt-2">
                        <div className="inline-flex items-center rounded-lg border border-[#E2DBF0] bg-[#F7F6FA]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                            className="p-1.5 text-[#241B30] hover:text-[#8A65B3]"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                            className="p-1.5 text-[#241B30] hover:text-[#8A65B3]"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Personalization summary */}
                  <div className="bg-[#EEEBF5] rounded-xl p-2.5 text-xs text-[#5E546B] space-y-1">
                    <p>
                      <strong className="text-[#241B30]">Para:</strong> {item.recipientName}
                    </p>
                    {item.dedicationMessage && (
                      <p className="italic">“{item.dedicationMessage}”</p>
                    )}
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#8A65B3]" />
                      <span>
                        {item.deliveryDate} • {item.deliverySlot}
                      </span>
                    </p>
                    {item.selectedExtras.length > 0 && (
                      <p>
                        <strong className="text-[#241B30]">Extras:</strong>{' '}
                        {item.selectedExtras.map((e) => `${e.name} (+S/ ${e.price})`).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="bg-[#EFE8F8]/70 border border-[#D6C5EC] rounded-xl p-3 text-xs text-[#241B30]">
                Completa tus datos de envío en Lima. Al confirmar, podrás coordinar fotos o pago
                al instante.
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241B30] mb-1">
                  Tu nombre (quien envía) *
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ej. Camila Mendoza"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#241B30] mb-1">
                    Tu WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder="987 654 321"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241B30] mb-1">
                    Cel. quien recibe *
                  </label>
                  <input
                    type="tel"
                    required
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="912 345 678"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241B30] mb-1">
                  Distrito de entrega en Lima *
                </label>
                <select
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                >
                  {LIMA_DISTRICTS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name} — {formatPEN(d.fee)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241B30] mb-1">
                  Dirección exacta y referencia *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Av. Larco 450, Dpto 302 (frente al parque)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241B30] mb-2">
                  Método de pago preferido *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Yape', 'Plin', 'Tarjeta', 'WhatsApp'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        paymentMethod === method
                          ? 'border-[#8A65B3] bg-[#EFE8F8] text-[#8A65B3]'
                          : 'border-[#D6C5EC] bg-white text-[#241B30] hover:bg-[#EEEBF5]'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && step !== 'success' && (
          <div className="border-t border-[#E2DBF0] bg-white p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5E546B]">
                <span>Subtotal</span>
                <span>{formatPEN(subtotal)}</span>
              </div>
              {step === 'checkout' && (
                <div className="flex justify-between text-[#5E546B]">
                  <span>Envío ({districtName})</span>
                  <span>{formatPEN(deliveryFee)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#241B30] pt-1.5 border-t border-[#E8E2F3]">
                <span>{step === 'checkout' ? 'Total a pagar' : 'Subtotal estimado'}</span>
                <span className="text-[#8A65B3]">
                  {formatPEN(step === 'checkout' ? grandTotal : subtotal)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  Continuar al Checkout Rápido
                </button>
                <a
                  href={buildWhatsAppUrl(buildOrderWhatsAppMessage())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#EEEBF5] hover:bg-[#E2DBF0] text-[#241B30] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#8A65B3]" />
                  Coordinar este carrito por WhatsApp
                </a>
              </div>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3.5 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                Confirmar Pedido • {formatPEN(grandTotal)}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
