"use client";

import React, { useState } from "react";
import { Plus, Image as ImageIcon, Settings2, Tag, X, UploadCloud, Save } from "lucide-react";

// Mock Database State
const initialProducts = [
  {
    id: "prod_8x9f2A",
    assetKey: "asset_duncan_audio_01",
    title: "Duncan the Man Hunter - Unabridged",
    type: "Audiobook",
    price: "$14.99",
    status: "Active",
    image: null,
  },
  {
    id: "prod_3mKp9Q",
    assetKey: "asset_koba_player_pro",
    title: "KOBA-I Audio Player License",
    type: "Plugin",
    price: "$49.00",
    status: "Active",
    image: null,
  },
  {
    id: "prod_7vBc4N",
    assetKey: "asset_course_mastery",
    title: "Vocal Mastery for Coaches",
    type: "Course",
    price: "$199.00",
    status: "Draft",
    image: null,
  }
];

export default function ProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const [editingProduct, setEditingProduct] = useState<typeof initialProducts[0] | null>(null);

  // Handle saving changes from the modal
  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    // Update the main products array with the edited values
    setProducts((prev) => 
      prev.map((p) => (p.id === editingProduct.id ? editingProduct : p))
    );
    
    // Close the modal
    setEditingProduct(null);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full relative">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Product Catalog</h1>
          <p className="text-sm text-zinc-400">
            Manage your audiobooks, e-books, courses, and system assets.
          </p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4" />
          Create New Product
        </button>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div 
            key={product.id} 
            className="group flex flex-col bg-zinc-950/50 border border-zinc-800 rounded-xl overflow-hidden hover:border-indigo-500/50 transition-all"
          >
            {/* Image Placeholder Area */}
            <div className="h-40 bg-zinc-900 flex items-center justify-center relative group-hover:bg-zinc-800/80 transition-colors cursor-pointer">
              {product.image ? (
                <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-zinc-500 group-hover:text-zinc-300 transition-colors">
                  <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                  <span className="text-xs font-medium uppercase tracking-wider">Upload Cover Art</span>
                </div>
              )}
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                <Tag className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] font-medium text-zinc-300 uppercase tracking-wider">{product.type}</span>
              </div>
            </div>

            {/* Product Details */}
            <div className="p-5 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-zinc-100 truncate pr-4">{product.title}</h3>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  product.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {product.status}
                </span>
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-zinc-500 font-mono bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                  ID: {product.assetKey}
                </span>
              </div>

              {/* Action Footer */}
              <div className="mt-auto pt-4 border-t border-zinc-800/50 flex items-center justify-between">
                <span className="text-lg font-bold text-white">{product.price}</span>
                <button 
                  onClick={() => setEditingProduct({ ...product })}
                  className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-indigo-400 transition-colors"
                >
                  <Settings2 className="w-4 h-4" />
                  Edit Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* THE EDIT DETAILS MODAL OVERLAY */}
      {/* ------------------------------------------------------------- */}
      {editingProduct && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/50">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-indigo-400" />
                Edit Asset Configuration
              </h2>
              <button 
                onClick={() => setEditingProduct(null)}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="p-6 overflow-y-auto">
              <form id="edit-form" onSubmit={handleSaveChanges} className="space-y-6">
                
                {/* Image Upload Area */}
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Cover Art / Product Image</label>
                  <div className="w-full h-32 border-2 border-dashed border-zinc-800 rounded-xl hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all flex flex-col items-center justify-center cursor-pointer group">
                    <UploadCloud className="w-8 h-8 text-zinc-500 group-hover:text-indigo-400 mb-2 transition-colors" />
                    <span className="text-sm text-zinc-400 group-hover:text-indigo-300">Click to upload or drag and drop</span>
                    <span className="text-xs text-zinc-600 mt-1">SVG, PNG, JPG or GIF (max. 800x400px)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Title */}
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-zinc-400">Display Title</label>
                    <input 
                      type="text" 
                      value={editingProduct.title}
                      onChange={(e) => setEditingProduct({...editingProduct, title: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  {/* Asset Key (Read Only) */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">System Asset Key</label>
                    <input 
                      type="text" 
                      value={editingProduct.assetKey}
                      readOnly
                      className="w-full bg-zinc-900/50 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-500 cursor-not-allowed font-mono text-sm"
                    />
                  </div>

                  {/* Product Type */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Product Category</label>
                    <select 
                      value={editingProduct.type}
                      onChange={(e) => setEditingProduct({...editingProduct, type: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 appearance-none"
                    >
                      <option value="Audiobook">Audiobook</option>
                      <option value="E-Book">E-Book</option>
                      <option value="Plugin">Plugin License</option>
                      <option value="Course">Coaching Course</option>
                    </select>
                  </div>

                  {/* Price */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Retail Price</label>
                    <input 
                      type="text" 
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({...editingProduct, price: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Status */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Visibility Status</label>
                    <select 
                      value={editingProduct.status}
                      onChange={(e) => setEditingProduct({...editingProduct, status: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 appearance-none"
                    >
                      <option value="Active">Active (Public)</option>
                      <option value="Draft">Draft (Hidden)</option>
                    </select>
                  </div>
                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-900/30 flex justify-end gap-3">
              <button 
                onClick={() => setEditingProduct(null)}
                className="px-5 py-2.5 text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="edit-form"
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-500/20"
              >
                <Save className="w-4 h-4" />
                Save Configurations
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}