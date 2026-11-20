import React, { useState, useEffect } from 'react';
import { X, Layers, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCreateCaseMutation, useUpdateCaseMutation } from '../api/casesApi';
import type { Case, Phone } from '../types';

interface CaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseToEdit?: Case | null;
  defaultPhoneId?: string;
  phones: Phone[];
}

export const CaseModal: React.FC<CaseModalProps> = ({
  isOpen,
  onClose,
  caseToEdit,
  defaultPhoneId,
  phones,
}) => {
  const [phoneId, setPhoneId] = useState('');
  const [name, setName] = useState('');
  const [image, setImage] = useState('');

  const [createCase, { isLoading: isCreating }] = useCreateCaseMutation();
  const [updateCase, { isLoading: isUpdating }] = useUpdateCaseMutation();

  const isSubmitting = isCreating || isUpdating;

  useEffect(() => {
    if (caseToEdit) {
      setPhoneId(caseToEdit.phone_id);
      setName(caseToEdit.name);
      setImage(caseToEdit.image || '');
    } else {
      setPhoneId(defaultPhoneId || (phones.length > 0 ? phones[0].id : ''));
      setName('');
      setImage('');
    }
  }, [caseToEdit, defaultPhoneId, phones, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!caseToEdit && !phoneId) {
      toast.error('Please select an associated phone model');
      return;
    }

    if (!name.trim()) {
      toast.error('Please enter a case name/variant');
      return;
    }

    try {
      if (caseToEdit) {
        await updateCase({
          id: caseToEdit.id,
          body: {
            name: name.trim(),
            image: image.trim(),
          },
        }).unwrap();
        toast.success(`Updated "${name.trim()}" successfully!`);
      } else {
        await createCase({
          phoneId,
          name: name.trim(),
          image: image.trim(),
        }).unwrap();
        toast.success(`Added case "${name.trim()}" successfully!`);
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
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {caseToEdit ? 'Edit Case' : 'Add New Phone Case'}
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
          {/* Associated Phone (Disabled in Edit Mode) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Associated Phone Model *
            </label>
            {caseToEdit ? (
              <div className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium">
                {caseToEdit.phone_name || 'Selected Phone'}
              </div>
            ) : (
              <select
                required
                value={phoneId}
                onChange={(e) => setPhoneId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-900"
              >
                <option value="" disabled>
                  Select a phone model...
                </option>
                {phones.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.brand ? `(${p.brand})` : ''}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Case Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Case Model / Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Silicone Case Midnight, MagSafe Armor"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-900 placeholder:text-slate-400"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Case Image URL (optional)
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
                <span>{caseToEdit ? 'Save Changes' : 'Create Case'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
