import React, { useRef, useState } from 'react';
import {
  Copy,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Search,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types/store';
import { formatPEN } from '../../utils/format';

/** Compress an uploaded image File into a lightweight JPEG Data URL for localStorage */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const ProductsModule: React.FC = () => {
  const {
    products,
    categories,
    occasions,
    addProduct,
    updateProduct,
    duplicateProduct,
    toggleProductActive,
    deleteProduct,
  } = useStore();

  const [query, setQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [price, setPrice] = useState('129');
  const [originalPrice, setOriginalPrice] = useState('');
  const [category, setCategory] = useState('boxes');
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(['aniversario']);
  const [stock, setStock] = useState('10');
  const [badge, setBadge] = useState('');
  const [description, setDescription] = useState('');
  const [includesText, setIncludesText] = useState('');
  const [isCustomizable, setIsCustomizable] = useState(true);
  const [isBestseller, setIsBestseller] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setSubtitle('');
    setPrice('129');
    setOriginalPrice('');
    setCategory(categories[0]?.slug || 'boxes');
    setSelectedOccasions(['aniversario']);
    setStock('10');
    setBadge('Nuevo');
    setDescription('');
    setIncludesText(
      'Caja boutique con lazo de satén\nTarjeta de dedicatoria personalizada gratis'
    );
    setIsCustomizable(true);
    setIsBestseller(false);
    setImages([]);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setSubtitle(p.subtitle);
    setPrice(String(p.price));
    setOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
    setCategory(p.category);
    setSelectedOccasions(p.occasions);
    setStock(String(p.stock));
    setBadge(p.badge || '');
    setDescription(p.description);
    setIncludesText(p.includes.join('\n'));
    setIsCustomizable(p.isCustomizable);
    setIsBestseller(Boolean(p.isBestseller));
    setImages(p.images);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      setFormError('Selecciona archivos de imagen válidos (JPG, PNG o WEBP).');
      return;
    }
    try {
      setFormError('');
      const compressed = await Promise.all(validFiles.map(compressImageFile));
      setImages((prev) => [...prev, ...compressed]);
    } catch {
      setFormError('No se pudo procesar una de las imágenes. Intenta con formato JPG o PNG.');
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    await handleFilesSelected(e.dataTransfer.files);
  };

  const makePrimaryImage = (idx: number) => {
    setImages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleOccasion = (slug: string) => {
    setSelectedOccasions((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Ingresa el nombre del regalo.');
      return;
    }
    if (images.length === 0) {
      setFormError('Sube al menos 1 fotografía desde tu dispositivo.');
      return;
    }

    const parsedPrice = Number(price) || 0;
    const parsedOrig = originalPrice.trim() ? Number(originalPrice) : undefined;
    const parsedStock = Number(stock) || 0;
    const includesArr = includesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const slugBase = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: name.trim(),
        subtitle: subtitle.trim(),
        price: parsedPrice,
        originalPrice: parsedOrig,
        category,
        occasions: selectedOccasions,
        stock: parsedStock,
        badge: badge.trim() || undefined,
        description: description.trim(),
        includes: includesArr,
        isCustomizable,
        isBestseller,
        images,
      });
      showToast('Producto actualizado y sincronizado en vivo.');
    } else {
      addProduct({
        slug: `${slugBase || 'regalo'}-${Date.now().toString().slice(-4)}`,
        name: name.trim(),
        subtitle: subtitle.trim() || 'Detalle romántico personalizado',
        price: parsedPrice,
        originalPrice: parsedOrig,
        category,
        occasions: selectedOccasions,
        stock: parsedStock,
        badge: badge.trim() || undefined,
        description:
          description.trim() ||
          'Regalo artesanal preparado con dedicación e incluye tarjeta personalizada.',
        includes: includesArr,
        isCustomizable,
        isBestseller,
        isActive: true,
        images,
      });
      showToast('Producto creado y publicado en vivo.');
    }

    setIsModalOpen(false);
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#241B30]">
            Gestión de Productos
          </h1>
          <p className="text-sm text-[#5E546B]">
            Crea, edita, duplica o pausa regalos. Los cambios se reflejan al instante en la tienda.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="btn-3d inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-bold"
        >
          <Plus className="w-4 h-4" />
          Nuevo Producto
        </button>
      </div>

      {/* Search */}
      {toastMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold">
          ✓ {toastMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E2DBF0] p-4 flex items-center gap-3 shadow-xs">
        <Search className="w-4 h-4 text-[#5E546B]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar producto por nombre o categoría..."
          className="flex-1 text-sm bg-transparent focus:outline-none"
        />
        <span className="text-xs font-semibold text-[#5E546B]">{filtered.length} productos</span>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#E2DBF0] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#EEEBF5] border-b border-[#E2DBF0] text-xs uppercase tracking-wider text-[#5E546B]">
                <th className="py-3.5 px-4">Producto</th>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-4">Precio</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2F3]">
              {filtered.map((p) => {
                const active = p.isActive !== false;
                return (
                  <tr key={p.id} className="hover:bg-[#EFE8F8]/30">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-12 h-14 rounded-xl object-cover bg-[#EEEBF5] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#241B30] truncate max-w-[230px]">
                            {p.name}
                          </p>
                          <p className="text-xs text-[#5E546B]">{p.images.length} fotos</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 capitalize text-xs font-semibold text-[#5E546B]">
                      {p.category}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#8A65B3]">{formatPEN(p.price)}</td>
                    <td className="py-3.5 px-4 text-xs font-semibold">{p.stock} u.</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {active ? 'Activo' : 'Pausado'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="p-2 rounded-lg text-[#241B30] hover:bg-[#EFE8F8] hover:text-[#8A65B3]"
                          title="Editar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateProduct(p.id)}
                          className="p-2 rounded-lg text-[#241B30] hover:bg-[#EFE8F8] hover:text-[#8A65B3]"
                          title="Duplicar"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleProductActive(p.id)}
                          className="p-2 rounded-lg text-[#241B30] hover:bg-[#EEEBF5]"
                          title={active ? 'Pausar / Ocultar' : 'Activar'}
                        >
                          {active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        {confirmDeleteId === p.id ? (
                          <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1">
                            <button
                              type="button"
                              onClick={() => {
                                deleteProduct(p.id);
                                setConfirmDeleteId(null);
                                showToast('Producto eliminado.');
                              }}
                              className="text-[11px] font-bold text-rose-700 hover:underline"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[11px] font-semibold text-[#5E546B] ml-1"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="p-2 rounded-lg text-[#5E546B] hover:bg-rose-50 hover:text-rose-700"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Editor Modal (Zero external URLs!) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241B30]/50 backdrop-blur-xs">
          <div className="bg-[#F7F6FA] w-full max-w-3xl max-h-[90vh] rounded-3xl border border-[#E2DBF0] shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E2DBF0]">
              <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
                {editingProduct ? 'Editar Producto' : 'Crear Nuevo Producto'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full text-[#5E546B] hover:bg-[#EFE8F8] hover:text-[#8A65B3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* DRAG & DROP + LOCAL FILE UPLOAD */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-2">
                  Fotografías del Regalo (Desde tu dispositivo) *
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                    isDragging
                      ? 'border-[#8A65B3] bg-[#EFE8F8]'
                      : 'border-[#D6C5EC] bg-white hover:border-[#8A65B3]/60'
                  }`}
                >
                  <UploadCloud className="w-9 h-9 text-[#8A65B3] mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#241B30]">
                    Arrastra y suelta tus fotos aquí
                  </p>
                  <p className="text-xs text-[#5E546B] mt-0.5 mb-4">
                    PNG, JPG o WEBP. Puedes subir múltiples fotos a la vez.
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void handleFilesSelected(e.target.files);
                      e.target.value = '';
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EFE8F8] hover:bg-[#8A65B3] text-[#8A65B3] hover:text-white border border-[#D6C5EC] text-xs sm:text-sm font-bold transition-colors"
                  >
                    <ImagePlus className="w-4 h-4" />
                    + Agregar Fotos desde mi Dispositivo
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative group aspect-square rounded-xl overflow-hidden border border-[#E2DBF0] bg-[#EEEBF5]"
                      >
                        <img src={img} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#8A65B3] text-white text-[10px] font-bold">
                            Principal
                          </span>
                        )}
                        <div className="absolute inset-0 bg-[#241B30]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => makePrimaryImage(idx)}
                              className="p-1.5 rounded-lg bg-white text-[#8A65B3]"
                              title="Marcar como foto principal"
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="p-1.5 rounded-lg bg-white text-rose-600"
                            title="Quitar foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Nombre del Producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Box Amor Eterno — Rosas & Trufas"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Subtítulo corto
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Ej. Rosas naturales preservadas con chocolates artesanales"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Precio de venta (S/) *
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Precio anterior (S/ opcional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="Para mostrar descuento"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Categoría
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                      Etiqueta (Badge)
                    </label>
                    <input
                      type="text"
                      value={badge}
                      onChange={(e) => setBadge(e.target.value)}
                      placeholder="Más vendido"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-2">
                  Ocasiones asociadas
                </label>
                <div className="flex flex-wrap gap-2">
                  {occasions.map((occ) => {
                    const checked = selectedOccasions.includes(occ.slug);
                    return (
                      <button
                        key={occ.slug}
                        type="button"
                        onClick={() => toggleOccasion(occ.slug)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                          checked
                            ? 'bg-[#8A65B3] text-white border-[#8A65B3]'
                            : 'bg-white text-[#241B30] border-[#D6C5EC] hover:bg-[#EFE8F8]'
                        }`}
                      >
                        {occ.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe la experiencia de este regalo..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                  ¿Qué incluye? (una línea por ítem)
                </label>
                <textarea
                  rows={3}
                  value={includesText}
                  onChange={(e) => setIncludesText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                />
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#241B30] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isCustomizable}
                    onChange={(e) => setIsCustomizable(e.target.checked)}
                    className="w-4 h-4 accent-[#8A65B3]"
                  />
                  Incluye tarjeta de dedicatoria personalizada
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#241B30] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBestseller}
                    onChange={(e) => setIsBestseller(e.target.checked)}
                    className="w-4 h-4 accent-[#8A65B3]"
                  />
                  Destacar en &ldquo;Los Más Vendidos&rdquo;
                </label>
              </div>

              {formError && (
                <p className="text-xs font-semibold text-[#8A65B3] bg-[#EFE8F8] px-3 py-2 rounded-xl">
                  {formError}
                </p>
              )}

              <div className="pt-3 border-t border-[#E2DBF0] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-[#EEEBF5] text-[#241B30] text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-3d px-6 py-2.5 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-bold"
                >
                  {editingProduct ? 'Guardar Cambios' : 'Publicar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
