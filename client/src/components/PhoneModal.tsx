import React, { useState, useEffect } from 'react';
import { X, Smartphone, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCreatePhoneMutation, useUpdatePhoneMutation } from '../api/casesApi';
import type { Phone } from '../types';

interface PhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  phoneToEdit?: Phone | null;
}

const COMMON_BRANDS = ['Apple', 'Samsung', 'Google', 'Xiaomi', 'OnePlus', 'Huawei'];

export const PhoneModal: React.FC<PhoneModalProps> = ({
  isOpen,
  onClose,
  phoneToEdit,
}) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [image, setImage] = useState('');

  const [createPhone, { isLoading: isCreating }] = useCreatePhoneMutation();
  const [updatePhone, { isLoading: isUpdating }] = useUpdatePhoneMutation();

  const isSubmitting = isCreating || isUpdating;

  useEffect(() => {
    if (phoneToEdit) {
      setName(phoneToEdit.name);
      setBrand(phoneToEdit.brand || '');
      setImage(phoneToEdit.image || '');
    } else {
      setName('');
      setBrand('Apple');
      setImage('');
    }
  }, [phoneToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter a phone model name');
      return;
    }

    try {
      if (phoneToEdit) {
        await updatePhone({
          id: phoneToEdit.id,
          body: {
            name: name.trim(),
            brand: brand.trim(),
            image: image.trim(),
          },
        }).unwrap();
        toast.success(`Updated "${name.trim()}" successfully!`);
      } else {
        await createPhone({
          name: name.trim(),
          brand: brand.trim(),
          image: image.trim(),
        }).unwrap();
        toast.success(`Created "${name.trim()}" successfully!`);
      }
      onClose();
    } catch (err: any) {
      const errMsg = err?.data?.message || 'An error occurred while saving';
      toast.error(errMsg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <Smartphone className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {phoneToEdit ? 'Edit Phone Model' : 'Add New Phone Model'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Phone Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Phone Model Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. iPhone 16 Pro Max, Galaxy S25 Ultra"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-900 placeholder:text-slate-400"
            />
          </div>

          {/* Brand */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Brand
            </label>
            <input
              type="text"
              placeholder="e.g. Apple, Samsung, Google"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-900 placeholder:text-slate-400 mb-2"
            />
            {/* Quick Brand Pills */}
            <div className="flex flex-wrap gap-1.5">
              {COMMON_BRANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrand(b)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                    brand.toLowerCase() === b.toLowerCase()
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 font-medium'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Image URL (optional)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-900 placeholder:text-slate-400"
              />
              {image && (
                <div className="w-10 h-10 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0 flex items-center justify-center">
                  <img
                    src={image}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs shadow-indigo-200 transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{phoneToEdit ? 'Save Changes' : 'Create Phone'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
