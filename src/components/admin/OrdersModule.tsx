import React, { useState } from 'react';
import { Calendar, MapPin, MessageCircle, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { OrderStatus } from '../../types/store';
import { buildWhatsAppUrlTo, formatPEN } from '../../utils/format';

const STATUS_OPTIONS: OrderStatus[] = [
  'Pendiente',
  'En preparación',
  'En camino',
  'Entregado',
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  Pendiente: 'bg-amber-50 text-amber-800 border-amber-200',
  'En preparación': 'bg-blue-50 text-blue-800 border-blue-200',
  'En camino': 'bg-purple-50 text-purple-800 border-purple-200',
  Entregado: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export const OrdersModule: React.FC = () => {
  const { orders, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'Todos'>('Todos');
  const [query, setQuery] = useState('');

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'Todos' || order.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      order.orderCode.toLowerCase().includes(q) ||
      order.senderName.toLowerCase().includes(q) ||
      order.district.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-[#241B30]">
          Pedidos Recibidos
        </h1>
        <p className="text-sm text-[#5E546B]">
          Administra dedicatorias, turnos de entrega en Lima y el estado de cada orden.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(['Todos', ...STATUS_OPTIONS] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-[#8A65B3] text-white'
                  : 'bg-white border border-[#E2DBF0] text-[#241B30] hover:bg-[#EFE8F8]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-[#E2DBF0] px-3.5 py-2 flex items-center gap-2 w-full md:w-64">
          <Search className="w-4 h-4 text-[#5E546B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar #orden, cliente, distrito..."
            className="flex-1 text-xs bg-transparent focus:outline-none"
          />
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2DBF0] p-12 text-center text-sm text-[#5E546B]">
            No hay pedidos que coincidan con el filtro seleccionado.
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-[#E2DBF0] p-5 shadow-xs space-y-4"
            >
              {/* Top Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E8E2F3]">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-lg bg-[#EFE8F8] text-[#8A65B3] text-xs font-extrabold">
                    #{order.orderCode}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#241B30]">{order.senderName}</p>
                    <p className="text-xs text-[#5E546B]">
                      Tel: {order.senderPhone} • Pago: <strong>{order.paymentMethod}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-lg font-extrabold text-[#8A65B3]">
                    {formatPEN(order.total)}
                  </span>

                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none ${
                      STATUS_COLORS[order.status]
                    }`}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Items + Dedications */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 space-y-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex gap-3 p-3 rounded-xl bg-[#F7F6FA] border border-[#E8E2F3]"
                    >
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-14 h-16 rounded-lg object-cover bg-[#EEEBF5] shrink-0"
                      />
                      <div className="flex-1 min-w-0 text-xs space-y-1">
                        <p className="font-bold text-[#241B30]">
                          {item.quantity}x {item.productName}
                        </p>
                        <p className="text-[#5E546B]">
                          <strong>Para:</strong> {item.recipientName}
                        </p>
                        {item.dedicationMessage && (
                          <p className="italic text-[#8A65B3] bg-[#EFE8F8]/70 px-2.5 py-1.5 rounded-lg">
                            “{item.dedicationMessage}”
                          </p>
                        )}
                        <p className="flex items-center gap-1.5 text-[#5E546B]">
                          <Calendar className="w-3.5 h-3.5 text-[#8A65B3]" />
                          <span>
                            {item.deliveryDate} • {item.deliverySlot}
                          </span>
                        </p>
                        {item.extras.length > 0 && (
                          <p className="text-[#5E546B]">
                            <strong>Extras:</strong> {item.extras.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery Info */}
                <div className="lg:col-span-5 bg-[#EEEBF5] rounded-xl p-4 flex flex-col justify-between gap-3 text-xs">
                  <div className="space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-[#5E546B]">
                      Datos de Entrega
                    </p>
                    <p className="flex items-start gap-1.5 text-[#241B30] font-semibold">
                      <MapPin className="w-4 h-4 text-[#8A65B3] shrink-0 mt-0.5" />
                      <span>
                        {order.district} — {order.address}
                      </span>
                    </p>
                    <p className="text-[#5E546B]">
                      Celular quien recibe: <strong>{order.recipientPhone}</strong>
                    </p>
                  </div>

                  <a
                    href={buildWhatsAppUrlTo(
                      order.senderPhone,
                      `Hola ${order.senderName} 💌, te escribimos de Juntos por tu pedido #${order.orderCode} (Estado: ${order.status}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white border border-[#D6C5EC] text-[#241B30] hover:text-[#8A65B3] font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#8A65B3]" />
                    Escribir al cliente por WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
