import React, { useState } from 'react';
import { CalendarHeart, Plus, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const CategoriesModule: React.FC = () => {
  const {
    categories,
    occasions,
    products,
    addCategory,
    toggleCategoryActive,
    deleteCategory,
    addOccasion,
    toggleOccasionActive,
    deleteOccasion,
  } = useStore();

  const [newCatName, setNewCatName] = useState('');
  const [catError, setCatError] = useState('');
  const [newOccName, setNewOccName] = useState('');
  const [newOccDesc, setNewOccDesc] = useState('');
  const [occError, setOccError] = useState('');

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    setCatError('');
    if (!newCatName.trim()) return;
    const slug = newCatName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const res = addCategory({
      slug,
      label: newCatName.trim(),
      shortLabel: newCatName.trim(),
      image:
        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
    });
    if (!res.ok) {
      setCatError(res.error || 'No se pudo agregar la categoría.');
      return;
    }
    setNewCatName('');
  };

  const handleAddOccasion = (e: React.FormEvent) => {
    e.preventDefault();
    setOccError('');
    if (!newOccName.trim()) return;
    const slug = newOccName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const res = addOccasion({
      slug,
      label: newOccName.trim(),
      description: newOccDesc.trim() || 'Colección especial por fecha.',
    });
    if (!res.ok) {
      setOccError(res.error || 'No se pudo crear la ocasión.');
      return;
    }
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

          <form onSubmit={handleAddCategory} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Nueva categoría (ej. Peluches)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] text-sm focus:outline-none focus:border-[#8A65B3]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar
              </button>
            </div>
            {catError && <p className="text-xs font-semibold text-rose-600">{catError}</p>}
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
                  <div className="flex items-center gap-2">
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
                    {count === 0 && (
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.slug)}
                        className="p-1.5 rounded-lg text-[#5E546B] hover:bg-rose-50 hover:text-rose-600"
                        title="Eliminar categoría sin productos"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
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
                className="px-4 py-2.5 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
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
            {occError && <p className="text-xs font-semibold text-rose-600">{occError}</p>}
          </form>

          <div className="divide-y divide-[#E8E2F3]">
            {occasions.map((occ) => (
              <div key={occ.slug} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#241B30]">{occ.label}</p>
                  <p className="text-xs text-[#5E546B]">{occ.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleOccasionActive(occ.slug)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      occ.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {occ.isActive ? 'Activa' : 'Pausada'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteOccasion(occ.slug)}
                    className="p-1.5 rounded-lg text-[#5E546B] hover:bg-rose-50 hover:text-rose-600"
                    title="Eliminar ocasión"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
