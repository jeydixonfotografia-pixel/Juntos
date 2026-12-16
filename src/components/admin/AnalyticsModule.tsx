import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  MousePointerClick,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPEN } from '../../utils/format';

export const AnalyticsModule: React.FC = () => {
  const { products, activeProducts, orders, analytics } = useStore();
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);

  const currentRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const revenueGrowth =
    analytics.lastMonthRevenue > 0
      ? ((currentRevenue - analytics.lastMonthRevenue) / analytics.lastMonthRevenue) * 100
      : 0;

  const visitsGrowth =
    analytics.lastMonthVisits > 0
      ? ((analytics.currentMonthVisits - analytics.lastMonthVisits) / analytics.lastMonthVisits) *
        100
      : 0;

  const pendingOrders = orders.filter((o) => o.status === 'Pendiente').length;
  const preparingOrders = orders.filter((o) => o.status === 'En preparación').length;
  const inTransitOrders = orders.filter((o) => o.status === 'En camino').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Entregado').length;

  const rankedProducts = useMemo(() => {
    return products
      .map((p) => {
        const stats = analytics.productStats[p.id] || { clicks: 0, addToCarts: 0 };
        const score = stats.clicks + stats.addToCarts * 2;
        return {
          product: p,
          clicks: stats.clicks,
          addToCarts: stats.addToCarts,
          score,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [products, analytics.productStats]);

  const topClicked = useMemo(() => {
    return [...rankedProducts].sort((a, b) => b.clicks - a.clicks)[0];
  }, [rankedProducts]);

  const topFive = rankedProducts.slice(0, 5);
  const maxScore = Math.max(...topFive.map((item) => item.score), 1);

  const maxChartValue = Math.max(
    ...analytics.weeklyComparison.flatMap((w) => [w.currentMonth, w.lastMonth]),
    100
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-[#241B30]">
          Resumen Ejecutivo y Analíticas
        </h1>
        <p className="text-sm text-[#5E546B] mt-0.5">
          Métricas en tiempo real conectadas con la tienda pública de Juntos.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Ventas */}
        <div className="bg-white rounded-2xl border border-[#E2DBF0] p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5E546B]">
              Ventas del Mes
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EFE8F8] text-[#8A65B3] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#241B30]">
            {formatPEN(currentRevenue)}
          </p>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                revenueGrowth >= 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {revenueGrowth >= 0 ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              {revenueGrowth >= 0 ? '+' : ''}
              {revenueGrowth.toFixed(1)}% vs mes pasado
            </span>
          </div>
        </div>

        {/* KPI 2: Pedidos */}
        <div className="bg-white rounded-2xl border border-[#E2DBF0] p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5E546B]">
              Pedidos Recibidos
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EEEBF5] text-[#8A65B3] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#241B30]">{orders.length}</p>
          <p className="text-xs text-[#5E546B]">
            <strong className="text-amber-700">{pendingOrders} pend.</strong> •{' '}
            <strong className="text-blue-700">{preparingOrders} prep.</strong> •{' '}
            <strong className="text-purple-700">{inTransitOrders} camino</strong> •{' '}
            <strong className="text-emerald-700">{deliveredOrders} entreg.</strong>
          </p>
        </div>

        {/* KPI 3: Visitantes */}
        <div className="bg-white rounded-2xl border border-[#E2DBF0] p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5E546B]">
              Visitantes en la Web
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EFE8F8] text-[#8A65B3] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#241B30]">
            {analytics.currentMonthVisits.toLocaleString('es-PE')}
          </p>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
              visitsGrowth >= 0
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {visitsGrowth >= 0 ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {visitsGrowth >= 0 ? '+' : ''}
            {visitsGrowth.toFixed(1)}% vs mes pasado
          </span>
        </div>

        {/* KPI 4: Productos Activos */}
        <div className="bg-white rounded-2xl border border-[#E2DBF0] p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5E546B]">
              Productos Activos
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EEEBF5] text-[#8A65B3] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#241B30]">
            {activeProducts.length}
          </p>
          <p className="text-xs text-[#5E546B]">
            de {products.length} regalos totales en catálogo
          </p>
        </div>
      </div>

      {/* Comparative Chart + Top Clicked Product */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Comparative Sales Chart */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E2DBF0] p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
                Comparativa de Ventas: Mes Actual vs. Mes Pasado
              </h2>
              <p className="text-xs text-[#5E546B]">
                Ingresos semanales en Soles (S/) y volumen de pedidos
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#8A65B3]" /> Mes actual
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#D6C5EC]" /> Mes pasado
              </span>
            </div>
          </div>

          {/* Interactive SVG/Bar Chart */}
          <div className="grid grid-cols-4 gap-4 pt-4 pb-2 items-end h-56 border-b border-[#E8E2F3]">
            {analytics.weeklyComparison.map((point, idx) => {
              const currH = Math.max((point.currentMonth / maxChartValue) * 100, 4);
              const lastH = Math.max((point.lastMonth / maxChartValue) * 100, 4);
              return (
                <div
                  key={point.label}
                  onMouseEnter={() => setHoveredWeek(idx)}
                  onMouseLeave={() => setHoveredWeek(null)}
                  className="relative flex flex-col items-center h-full justify-end group"
                >
                  {hoveredWeek === idx && (
                    <div className="absolute -top-10 z-10 bg-[#241B30] text-white text-[11px] px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-lg">
                      Actual: {formatPEN(point.currentMonth)} ({point.ordersCurrent} ped.) | Ant:{' '}
                      {formatPEN(point.lastMonth)}
                    </div>
                  )}
                  <div className="flex items-end justify-center gap-2 w-full h-44 px-2">
                    <div
                      style={{ height: `${currH}%` }}
                      className="w-6 sm:w-9 rounded-t-lg bg-gradient-to-t from-[#8A65B3] to-[#B59AD6] transition-all duration-300 group-hover:opacity-90"
                    />
                    <div
                      style={{ height: `${lastH}%` }}
                      className="w-6 sm:w-9 rounded-t-lg bg-[#D6C5EC] transition-all duration-300"
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#5E546B] mt-2">{point.label}</span>
                </div>
              );
            })}
          </div>

          {/* Automatic textual performance summary */}
          <div className="bg-[#EFE8F8]/70 border border-[#D6C5EC] rounded-xl p-3.5 text-xs sm:text-sm text-[#241B30]">
            <strong>Resumen automático:</strong> Tus ingresos actuales alcanzan{' '}
            <strong className="text-[#8A65B3]">{formatPEN(currentRevenue)}</strong> frente a{' '}
            <strong>{formatPEN(analytics.lastMonthRevenue)}</strong> del mes pasado (
            {revenueGrowth >= 0 ? 'crecimiento' : 'variación'} de{' '}
            <strong>
              {revenueGrowth >= 0 ? '+' : ''}
              {revenueGrowth.toFixed(1)}%
            </strong>
            ), con {orders.length} pedidos registrados.
          </div>
        </div>

        {/* Producto con Más Clics */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E2DBF0] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8A65B3]">
                Producto Más Visitado
              </span>
              <MousePointerClick className="w-4 h-4 text-[#8A65B3]" />
            </div>

            {topClicked && (
              <div className="space-y-4">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#EEEBF5] border border-[#E2DBF0]">
                  <img
                    src={topClicked.product.images[0]}
                    alt={topClicked.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-[#241B30] line-clamp-2">
                    {topClicked.product.name}
                  </h3>
                  <p className="text-sm font-bold text-[#8A65B3] mt-1">
                    {formatPEN(topClicked.product.price)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <div className="p-3 rounded-xl bg-[#EFE8F8] text-center">
                    <p className="text-xl font-extrabold text-[#8A65B3]">{topClicked.clicks}</p>
                    <p className="text-[11px] font-semibold text-[#5E546B] flex items-center justify-center gap-1">
                      <Eye className="w-3 h-3" /> Clics / Vistas
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EEEBF5] text-center">
                    <p className="text-xl font-extrabold text-[#241B30]">
                      {topClicked.addToCarts}
                    </p>
                    <p className="text-[11px] font-semibold text-[#5E546B]">Agregado al carrito</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top 5 Ranking */}
      <div className="bg-white rounded-2xl border border-[#E2DBF0] p-6 shadow-xs">
        <div className="mb-5">
          <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
            Ranking: Los que Más Llaman la Atención
          </h2>
          <p className="text-xs text-[#5E546B]">
            Top 5 regalos con mayor interacción (clics en tienda + veces agregados al carrito)
          </p>
        </div>

        <div className="space-y-4">
          {topFive.map((item, idx) => {
            const pct = Math.round((item.score / maxScore) * 100);
            return (
              <div key={item.product.id} className="flex items-center gap-4">
                <span className="w-6 text-center font-editorial text-xl font-bold text-[#8A65B3]">
                  #{idx + 1}
                </span>
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-12 h-12 rounded-xl object-cover bg-[#EEEBF5] shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#241B30] truncate">
                      {item.product.name}
                    </p>
                    <span className="text-xs font-bold text-[#5E546B] shrink-0">
                      {item.clicks} clics • {item.addToCarts} carritos
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EEEBF5] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#8A65B3] to-[#B59AD6]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
