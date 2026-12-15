import React, { useState } from 'react';
import { CalendarHeart, Plus, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const CategoriesModule: React.FC = () => {
  const {
    categories,
    occasions,
    products,
    addCategory,
    toggleCategoryActive,
    addOccasion,
    toggleOccasionActive,
  } = useStore();

  const [newCatName, setNewCatName] = useState('');
  const [newOccName, setNewOccName] = useState('');
  const [newOccDesc, setNewOccDesc] = useState('');

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const slug = newCatName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    addCategory({
      slug,
      label: newCatName.trim(),
      shortLabel: newCatName.trim(),
      image:
        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
    });
    setNewCatName('');
  };

  const handleAddOccasion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOccName.trim()) return;
    const slug = newOccName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    addOccasion({
      slug,
      label: newOccName.trim(),
      description: newOccDesc.trim() || 'Colección especial por fecha.',
    });
    setNewOccName('');
    setNewOccDesc('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl font-semibold text-[#241B30]">
          Categorías y Fechas Especiales
        </h1>
        <p className="text-sm text-[#5E546B]">
          Activa, pausa o crea nuevas categorías y campañas por ocasión en la tienda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categorías */}
        <div className="bg-white rounded-2xl border border-[#E2DBF0] p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5">
            <Tag className="w-5 h-5 text-[#8A65B3]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
              Categorías del Catálogo
            </h2>
          </div>

          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Nueva categoría (ej. Peluches)"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] text-sm focus:outline-none focus:border-[#8A65B3]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#8A65B3] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Agregar
            </button>
          </form>

          <div className="divide-y divide-[#E8E2F3]">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.slug).length;
              return (
                <div key={cat.slug} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#241B30]">{cat.label}</p>
                    <p className="text-xs text-[#5E546B]">{count} productos asociados</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCategoryActive(cat.slug)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      cat.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {cat.isActive ? 'Visible' : 'Oculta'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fechas Especiales / Ocasiones */}
        <div className="bg-white rounded-2xl border border-[#E2DBF0] p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5">
            <CalendarHeart className="w-5 h-5 text-[#8A65B3]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
              Ocasiones y Fechas Especiales
            </h2>
          </div>

          <form onSubmit={handleAddOccasion} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newOccName}
                onChange={(e) => setNewOccName(e.target.value)}
                placeholder="Ej. San Valentín / Día de la Madre"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] text-sm focus:outline-none focus:border-[#8A65B3]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#8A65B3] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Crear
              </button>
            </div>
            <input
              type="text"
              value={newOccDesc}
              onChange={(e) => setNewOccDesc(e.target.value)}
              placeholder="Descripción breve (opcional)"
              className="w-full px-3.5 py-2 rounded-xl border border-[#D6C5EC] text-xs focus:outline-none focus:border-[#8A65B3]"
            />
          </form>

          <div className="divide-y divide-[#E8E2F3]">
            {occasions.map((occ) => (
              <div key={occ.slug} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#241B30]">{occ.label}</p>
                  <p className="text-xs text-[#5E546B]">{occ.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleOccasionActive(occ.slug)}
                  className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-colors ${
                    occ.isActive
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {occ.isActive ? 'Activa' : 'Pausada'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
