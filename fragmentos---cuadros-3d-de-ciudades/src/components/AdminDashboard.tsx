/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { Order, Product } from "../types";
import { ShieldCheck, Database, Calendar, Eye, Activity, User, MapPin, Truck, HelpCircle, Plus, Trash2, Image as ImageIcon, Upload, Check, Globe, Sparkles } from "lucide-react";

interface AdminDashboardProps {
  orders: Order[];
  onUpdateOrderStatus: (index: number, newStatus: "pending" | "processing" | "shipped") => void;
  onSelectProductInMap: (lat: number, lng: number, zoom: number, name: string) => void;
  onSeedDemoOrders: () => void;
  onClearOrders: () => void;
  products: Product[];
  onAddProduct: (newProduct: Product) => void;
  onEditProduct: (updatedProduct: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export default function AdminDashboard({
  orders,
  onUpdateOrderStatus,
  onSelectProductInMap,
  onSeedDemoOrders,
  onClearOrders,
  products,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
}: AdminDashboardProps) {
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);

  // States for adding a custom product design
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [newProductName, setNewProductName] = useState("");
  const [newProductDescription, setNewProductDescription] = useState("");
  const [newProductPrice, setNewProductPrice] = useState(159000);
  const [newProductStock, setNewProductStock] = useState(5);
  const [newProductLat, setNewProductLat] = useState(6.2442);
  const [newProductLngState, setNewProductLngState] = useState(-75.5812);
  const [newProductZoom, setNewProductZoom] = useState(13.5);
  const [newProductImage, setNewProductImage] = useState("/src/assets/images/bogota_3d_frame_1781095869593.png");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const PRESET_CITIES = [
    { name: "Medellín", lat: 6.2442, lng: -75.5812, zoom: 13.5, img: "/src/assets/images/bogota_3d_frame_1781095869593.png" },
    { name: "Cali", lat: 3.4516, lng: -76.5320, zoom: 13.5, img: "/src/assets/images/barcelona_3d_frame_1781095898025.png" },
    { name: "Cartagena", lat: 10.3910, lng: -75.4794, zoom: 13.5, img: "/src/assets/images/paris_3d_frame_1781095885040.png" },
    { name: "Bucaramanga", lat: 7.1193, lng: -73.1227, zoom: 13.5, img: "/src/assets/images/bogota_3d_frame_1781095869593.png" },
  ];

  const handleApplyPreset = (preset: any) => {
    setNewProductName("Fragmento " + preset.name);
    setNewProductLat(preset.lat);
    setNewProductLngState(preset.lng);
    setNewProductZoom(preset.zoom);
    setNewProductImage(preset.img);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setNewProductImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setNewProductImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName.trim()) return;

    const newProduct: Product = {
      id: editingProductId || ("frag_" + newProductName.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/[^a-z0-9]/g, "_")),
      name: newProductName,
      description: newProductDescription || "Escultura tridimensional de alta resolución procesada con PLA bioplástico.",
      basePrice: newProductPrice,
      image: newProductImage,
      stock: newProductStock,
      details: {
        lat: Number(newProductLat),
        lng: Number(newProductLngState),
        zoom: Number(newProductZoom),
      }
    };

    if (editingProductId) {
      onEditProduct(newProduct);
    } else {
      onAddProduct(newProduct);
    }
    
    // Reset fields
    setEditingProductId(null);
    setNewProductName("");
    setNewProductDescription("");
    setNewProductPrice(159000);
    setNewProductStock(5);
    setShowProductForm(false);
  };

  const handleEditClick = (prod: Product) => {
    setEditingProductId(prod.id);
    setNewProductName(prod.name);
    setNewProductDescription(prod.description);
    setNewProductPrice(prod.basePrice);
    setNewProductStock(prod.stock || 0);
    setNewProductLat(prod.details.lat);
    setNewProductLngState(prod.details.lng);
    setNewProductZoom(prod.details.zoom);
    setNewProductImage(prod.image);
    setShowProductForm(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  return (
    <section className="w-full bg-[#F5F5F5] text-black py-24 px-4 md:px-12 border-t border-gray-100">
      <div className="max-w-7xl mx-auto space-y-12 select-none">
        
        {/* Title panel */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gray-150 pb-8 gap-6">
          <div className="max-w-2xl">
            <span className="text-[10px] font-mono tracking-[0.3em] text-gray-400 uppercase font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-black" /> Taller Principal
            </span>
            <h2 className="text-3xl md:text-5xl font-light tracking-tight mt-2 text-black">Administración de Órdenes</h2>
            <p className="text-gray-500 font-sans text-xs md:text-sm mt-4 leading-relaxed">
              Supervia los pedidos y extrae las coordenadas geográficas exactas de las áreas personalizadas capturadas por los coleccionistas para iniciar el proceso de maquinación 3D ecológico.
            </p>
          </div>

          {/* Quick simulation seeders */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onSeedDemoOrders}
              className="px-5 py-3 bg-black hover:bg-neutral-900 text-white font-mono text-[10px] uppercase tracking-widest transition-all rounded-none font-bold shadow-sm"
            >
              Sembrar Órdenes Demo
            </button>
            <button
              onClick={onClearOrders}
              className="px-5 py-3 bg-white hover:bg-gray-100 text-black border border-gray-200 font-mono text-[10px] uppercase tracking-widest transition-all rounded-none font-bold"
            >
              Vaciar Historial
            </button>
          </div>
        </div>

        {/* Dynamic Analytics Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white border border-gray-150 p-6 rounded-none flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#999999] block mb-1">Total Recaudado</span>
              <span className="text-2xl font-mono font-bold text-black">
                COP {orders.reduce((acc, o) => acc + o.total, 0).toLocaleString()}
              </span>
            </div>
            <Activity className="w-6 h-6 text-gray-300" />
          </div>

          <div className="bg-white border border-gray-150 p-6 rounded-none flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#999999] block mb-1">Órdenes Totales</span>
              <span className="text-2xl font-mono font-bold text-black">{orders.length}</span>
            </div>
            <Database className="w-6 h-6 text-gray-300" />
          </div>

          <div className="bg-white border border-gray-150 p-6 rounded-none flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#999999] block mb-1">En Impresión</span>
              <span className="text-2xl font-mono font-bold text-amber-600">
                {orders.filter((o) => o.status === "processing").length}
              </span>
            </div>
            <Truck className="w-6 h-6 text-amber-500/20" />
          </div>

          <div className="bg-white border border-gray-150 p-6 rounded-none flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#999999] block mb-1">Despachados</span>
              <span className="text-2xl font-mono font-bold text-emerald-600">
                {orders.filter((o) => o.status === "shipped").length}
              </span>
            </div>
            <Calendar className="w-6 h-6 text-emerald-500/20" />
          </div>
        </div>

        {/* Main Orders Row Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Orders list - 8 Columns */}
          <div className="lg:col-span-8 bg-white border border-gray-155 rounded-none shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAFAFA]">
              <h3 className="text-base font-light tracking-tight text-black">
                Pedidos Registrados en el Sistema
              </h3>
              <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">
                Sync On
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-20 px-8 text-gray-400 space-y-4">
                <p className="text-sm">No hay pedidos registrados por el momento.</p>
                <p className="text-xs max-w-sm mx-auto leading-relaxed">
                  Utiliza el botón de arriba <strong>"Sembrar Órdenes Demo"</strong> para generar un historial ficticio con coordenadas colombianas de prueba gratuitas.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs divide-y divide-gray-150">
                  <thead className="bg-[#FAFAFA] text-gray-400 font-mono text-[9px] uppercase tracking-widest">
                    <tr>
                      <th className="px-6 py-4">Cliente / Fecha</th>
                      <th className="px-6 py-4">Ítems</th>
                      <th className="px-6 py-4">Especificación</th>
                      <th className="px-6 py-4">Total Despacho</th>
                      <th className="px-6 py-4">Estado</th>
                      <th className="px-6 py-4 text-right">Detalle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-black">
                    {orders.map((order, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 space-y-0.5">
                          <span className="font-bold text-black block">{order.shipping.fullName}</span>
                          <span className="text-[10px] text-gray-400 font-mono">
                            {new Date(order.createdAt).toLocaleDateString("es-CO", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-black bg-[#FAFAFA] border border-gray-200 px-2.5 py-1 rounded-none text-[10px] leading-none">
                            {order.items.reduce((totalQty, it) => totalQty + it.quantity, 0)} piezas
                          </span>
                        </td>
                        <td className="px-6 py-4 space-y-1">
                          {order.items.map((it) => (
                            <div key={it.id} className="flex flex-col text-[10px] leading-tight">
                              <span className="font-semibold text-black truncate max-w-[150px]">{it.name}</span>
                              <span className="text-gray-400 font-mono uppercase tracking-wider text-[8px] pt-0.5">
                                {it.size} cm • {it.color}
                              </span>
                            </div>
                          ))}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-black">
                            COP {order.total.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={order.status}
                            onChange={(e) => onUpdateOrderStatus(idx, e.target.value as any)}
                            className={`p-2 text-[9px] font-mono tracking-widest font-bold rounded-none uppercase border focus:outline-none cursor-pointer ${
                              order.status === "pending"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : order.status === "processing"
                                ? "bg-sky-50 text-sky-700 border-sky-200"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            <option value="pending">No Pago</option>
                            <option value="processing">En Relieve</option>
                            <option value="shipped">Despachado</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedOrderDetail(order)}
                            className="px-3 py-1.5 hover:bg-black hover:text-white border border-gray-200 text-black transition-all font-mono tracking-widest text-[9px] uppercase font-bold"
                            title="Inspeccionar mapa completo"
                          >
                            VER
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Map Coordinates Inspections HUD - 4 Columns */}
          <div className="lg:col-span-4 bg-white border border-gray-155 rounded-none p-6 md:p-8 space-y-6 shadow-sm">
            <h3 className="text-base font-light tracking-tight text-black pb-4 border-b border-gray-100 flex items-center gap-2">
              <Eye className="w-5 h-5 text-black" /> Detalle Geográfico
            </h3>

            {selectedOrderDetail ? (
              <div className="space-y-6">
                
                {/* Customer overview */}
                <div className="space-y-3 bg-[#FAFAFA] p-5 border border-gray-150 rounded-none">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-gray-400">Cliente de la orden</div>
                  <div className="space-y-1 bg-white p-4 border border-gray-150">
                    <div className="text-sm text-black font-semibold">{selectedOrderDetail.shipping.fullName}</div>
                    <div className="text-[11px] text-gray-500">{selectedOrderDetail.shipping.email} | {selectedOrderDetail.shipping.phone}</div>
                    <div className="text-[11px] text-gray-600 leading-normal pt-1.5 border-t border-gray-100 mt-1.5">
                      Dirección: {selectedOrderDetail.shipping.address}, {selectedOrderDetail.shipping.city}, {selectedOrderDetail.shipping.department}
                    </div>
                  </div>
                </div>

                {/* Items and coordinate listings */}
                <div className="space-y-4">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-gray-400">Archivos GIS y Coordenadas</div>
                  
                  {selectedOrderDetail.items.map((it, itemIdx) => (
                    <div key={itemIdx} className="border border-gray-150 bg-white p-5 rounded-none space-y-4 shadow-sm">
                      <div className="flex justify-between items-baseline border-b border-gray-100 pb-2">
                        <span className="text-xs font-bold text-black leading-tight">
                          {it.name}
                        </span>
                        <span className="font-mono text-[9px] text-[#999999] uppercase tracking-wider">{it.size} cm</span>
                      </div>

                      {it.isCustom && it.customDetails ? (
                        <div className="space-y-3 text-xs font-mono text-gray-500">
                          <div className="text-black font-sans font-semibold">
                            Ubicación: <span className="font-bold">{it.customDetails.address.split(",")[0]}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10.5px] bg-[#FAFAFA] p-3 border border-gray-150 rounded-none font-medium text-gray-700">
                            <div>Latitud:</div>
                            <div className="text-right text-black font-bold">{it.customDetails.latitude.toFixed(6)}</div>
                            <div>Longitud:</div>
                            <div className="text-right text-black font-bold">{it.customDetails.longitude.toFixed(6)}</div>
                            <div>Zoom:</div>
                            <div className="text-right text-black font-bold">{it.customDetails.zoom}</div>
                            <div>Estilo:</div>
                            <div className="text-right text-black font-bold uppercase">{it.customDetails.style}</div>
                          </div>
                          
                          {/* Map loader */}
                          <button
                            type="button"
                            onClick={() => onSelectProductInMap(it.customDetails!.latitude, it.customDetails!.longitude, it.customDetails!.zoom, it.name)}
                            className="w-full bg-black hover:bg-neutral-900 text-white font-mono text-[10px] uppercase py-3.5 tracking-widest transition-all flex items-center justify-center gap-2 rounded-none font-bold"
                          >
                            <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Ubicar en Mapa
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3 text-xs font-mono text-gray-400 leading-normal">
                          <p>
                            Modelo catalogado pre-fijado para el centro del archivo de la ciudad. No requiere encuadre manual.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              // We can center on designated static city coordinates
                              if (it.productId === "frag_bog") onSelectProductInMap(4.6097, -74.0817, 13.5, it.name);
                              if (it.productId === "frag_par") onSelectProductInMap(48.8566, 2.3522, 13.8, it.name);
                              if (it.productId === "frag_bar") onSelectProductInMap(41.3851, 2.1734, 14.1, it.name);
                            }}
                            className="w-full bg-black hover:bg-neutral-900 text-white font-mono text-[10px] uppercase py-3.5 tracking-widest transition-all flex items-center justify-center gap-2 rounded-none font-bold"
                          >
                            <MapPin className="w-3.5 h-3.5 text-white" /> Ubicar Ciudad
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

              </div>
            ) : (
              <div className="text-center py-16 text-gray-400 text-xs flex flex-col items-center justify-center gap-3 bg-[#FAFAFA] border border-gray-150 p-6">
                <HelpCircle className="w-6 h-6 text-gray-300" />
                <span className="leading-relaxed">Haz clic en "VER" en cualquier renglón del listado para inspeccionar sus archivos topográficos de corte 3D.</span>
              </div>
            )}
          </div>

        </div>

        {/* Divider */}
        <hr className="border-gray-200/80 my-10" />

        {/* Collection Panel Title */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-gray-150 pb-6">
            <div className="max-w-2xl">
              <span className="text-[10px] font-mono tracking-[0.3em] text-gray-400 uppercase font-bold flex items-center gap-1.5">
                <Database className="w-4 h-4 text-black animate-pulse" /> Catálogo Activo
              </span>
              <h3 className="text-2xl md:text-3xl font-light tracking-tight mt-2 text-black">Administración de Colección</h3>
              <p className="text-gray-500 text-xs md:text-sm font-sans mt-2">
                Consulta y gestiona las obras de relieves predefinidos mostrados en el e-commerce principal. Agrega nuevos modelos con sus coordenadas cartográficas a la base de datos local.
              </p>
            </div>
            <button
              onClick={() => setShowProductForm(!showProductForm)}
              className="px-5 py-3.5 bg-black hover:bg-neutral-900 text-white font-mono text-[10px] uppercase tracking-widest transition-all rounded-none font-bold flex items-center gap-2 shadow-sm self-start md:self-auto"
            >
              <Plus className="w-4 h-4" /> {showProductForm ? "Cerrar Formulario" : "Agregar Nuevo Relieve"}
            </button>
          </div>

          {/* Form to add custom product */}
          {showProductForm && (
            <form onSubmit={handleCreateProduct} className="bg-white border-2 border-black p-6 md:p-8 space-y-6 animate-in slide-in-from-top-6 duration-300">
              <div className="border-b border-gray-200 pb-4">
                <h4 className="text-base font-light font-sans text-black uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" /> Nuevo Diseño de Relieve Predefinido
                </h4>
                <p className="text-[11px] text-gray-400 mt-1">Completa los campos. Puedes cargar una imagen propia o autocompletar con presets colombianos.</p>
              </div>

              {/* Presets help */}
              <div className="space-y-2">
                <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400 block font-bold">Autocompletar con ciudad ejemplo de colombia</span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_CITIES.map((prest) => (
                    <button
                      key={prest.name}
                      type="button"
                      onClick={() => handleApplyPreset(prest)}
                      className="px-3 py-1.5 bg-[#F9F9F9] hover:bg-black hover:text-white border border-gray-200 font-mono text-[9px] uppercase tracking-wider transition-all"
                    >
                      + {prest.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left hand panel: metadata Inputs */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Nombre del Relieve *</label>
                    <input
                      type="text"
                      required
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                      placeholder="Ej. Fragmento Medellín"
                      className="w-full bg-white border border-gray-300 p-3 text-xs text-black focus:outline-none focus:border-black rounded-none font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Descripción Corta *</label>
                    <textarea
                      required
                      value={newProductDescription}
                      onChange={(e) => setNewProductDescription(e.target.value)}
                      placeholder="Ej. El valle de Aburrá desde un ángulo topográfico que expone la densidad metropolitana..."
                      rows={3}
                      className="w-full bg-white border border-gray-300 p-3 text-xs text-black focus:outline-none focus:border-black rounded-none resize-none font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Precio (COP) *</label>
                      <input
                        type="number"
                        required
                        value={newProductPrice}
                        onChange={(e) => setNewProductPrice(Number(e.target.value))}
                        placeholder="159000"
                        className="w-full bg-white border border-gray-300 p-3 text-xs text-black focus:outline-none focus:border-black rounded-none font-mono"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Stock *</label>
                      <input
                        type="number"
                        required
                        value={newProductStock}
                        onChange={(e) => setNewProductStock(Number(e.target.value))}
                        placeholder="5"
                        className="w-full bg-white border border-gray-300 p-3 text-xs text-black focus:outline-none focus:border-black rounded-none font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Zoom *</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={newProductZoom}
                        onChange={(e) => setNewProductZoom(Number(e.target.value))}
                        placeholder="13.5"
                        className="w-full bg-white border border-gray-300 p-3 text-xs text-black focus:outline-none focus:border-black rounded-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Latitud Central *</label>
                      <input
                        type="number"
                        step="0.000001"
                        required
                        value={newProductLat}
                        onChange={(e) => setNewProductLat(Number(e.target.value))}
                        className="w-full bg-white border border-gray-300 p-3 text-xs text-black focus:outline-none focus:border-black rounded-none font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Longitud Central *</label>
                      <input
                        type="number"
                        step="0.000001"
                        required
                        value={newProductLngState}
                        onChange={(e) => setNewProductLngState(Number(e.target.value))}
                        className="w-full bg-white border border-gray-300 p-3 text-xs text-black focus:outline-none focus:border-black rounded-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Right hand panel: Upload Image options */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-black block font-bold">Imagen del Relieve *</label>
                    
                    {/* Frame image preview */}
                    {newProductImage && (
                      <div className="relative aspect-video w-full bg-gray-50 border border-gray-200 overflow-hidden flex items-center justify-center mb-3">
                        <img src={newProductImage} alt="Relieve preliminar" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                        <span className="absolute bottom-2 left-2 bg-black/75 text-white font-mono text-[8px] uppercase tracking-widest px-2 py-1">PREVISUALIZACIÓN</span>
                      </div>
                    )}

                    {/* Drag and Drop zone */}
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed p-6 text-center transition-colors cursor-pointer rounded-none flex flex-col items-center justify-center gap-2 ${
                        dragActive ? "border-black bg-neutral-50" : "border-gray-200 hover:border-gray-400 bg-white"
                      }`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="w-6 h-6 text-gray-400" />
                      <div className="text-xs font-sans">
                        <span className="font-bold underline text-black">Haz clic para subir</span> o arrastra y suelta tu archivo de imagen
                      </div>
                      <p className="text-[10px] text-gray-400 font-mono uppercase">PNG, JPG, SVG (MÁX Base64)</p>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block font-bold">O introduce URL directa (opcional)</label>
                    <input
                      type="text"
                      value={newProductImage}
                      onChange={(e) => setNewProductImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-white border border-[#E1E1E1] p-3 text-xs text-black focus:outline-none focus:border-black rounded-none font-sans"
                    />
                  </div>
                </div>

              </div>

              {/* Submit panel */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-6 py-3.5 bg-white border border-gray-200 text-black font-mono text-[10px] uppercase tracking-widest hover:bg-gray-150 transition-colors rounded-none font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-8 py-3.5 bg-emerald-600 text-white font-mono text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all rounded-none font-bold flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Guardar en Colección
                </button>
              </div>
            </form>
          )}

          {/* Catalog grid inside admin view */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((prod) => (
              <div key={prod.id} className="bg-white border border-gray-250 rounded-none shadow-sm flex flex-col justify-between group overflow-hidden">
                <div className="relative aspect-video w-full bg-[#FAFAFA] border-b border-gray-100 overflow-hidden">
                  <img src={prod.image} alt={prod.name} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute top-3 left-3 bg-black text-white px-2.5 py-1 text-[8px] font-mono uppercase tracking-widest border border-black">ID: {prod.id}</span>
                </div>
                
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-baseline gap-2">
                      <h4 className="text-base font-semibold text-black tracking-tight">{prod.name}</h4>
                      <span className="text-xs font-mono font-bold text-neutral-800">COP {prod.basePrice.toLocaleString()}</span>
                    </div>
                    <p className="text-xs font-sans text-gray-500 line-clamp-3 leading-relaxed">
                      {prod.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-gray-100 flex flex-col justify-end">
                    {/* Meta coords badge */}
                    <div className="flex items-center gap-1.5 font-mono text-[9px] text-gray-400">
                      <Globe className="w-3.5 h-3.5 text-zinc-400" />
                      <span>LatLng: {prod.details?.lat?.toFixed(4)}, {prod.details?.lng?.toFixed(4)} | Zoom: {prod.details?.zoom}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProductInMap(prod.details.lat, prod.details.lng, prod.details.zoom, prod.name)}
                        className="flex-1 py-2 bg-[#F9F9F9] hover:bg-neutral-900 hover:text-white transition-all text-black font-mono text-[9px] uppercase tracking-wider font-bold border border-gray-200 rounded-none flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Probar Mapa
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => handleEditClick(prod)}
                        className="py-2 px-3 bg-[#F9F9F9] hover:bg-neutral-900 hover:text-white transition-all text-black font-mono text-[9px] uppercase tracking-wider font-bold border border-gray-200 rounded-none flex items-center justify-center gap-1"
                        title="Editar catálogo"
                      >
                        Editar
                      </button>

                      {/* Delete button */}
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(prod.id)}
                        className="p-2 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white transition-colors border border-red-100 hover:border-red-500 rounded-none"
                        title="Eliminar de catálogo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
