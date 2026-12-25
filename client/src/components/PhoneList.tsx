import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Plus,
  Smartphone,
  Edit2,
  Trash2,
  Layers,
  ChevronRight,
  Filter,
  Loader2,
} from 'lucide-react';
import { useGetPhonesQuery } from '../api/casesApi';
import type { Phone } from '../types';

interface PhoneListProps {
  availableBrands: string[];
  onAddPhone: () => void;
  onEditPhone: (phone: Phone) => void;
  onDeletePhone: (phone: Phone) => void;
  onSelectPhoneForCases: (phone: Phone) => void;
}

export const PhoneList: React.FC<PhoneListProps> = ({
  availableBrands,
  onAddPhone,
  onEditPhone,
  onDeletePhone,
  onSelectPhoneForCases,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [page, setPage] = useState(1);
  const [accumulatedPhones, setAccumulatedPhones] = useState<Phone[]>([]);

  // Debounce search input so we don't spam requests while typing
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Reset pagination & list when search or brand filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedBrand]);

  // Fetch paginated phones from SQLite database
  const { data, isLoading, isFetching } = useGetPhonesQuery({
    search: debouncedSearch,
    brand: selectedBrand,
    page,
    limit: 12,
  });

  // Accumulate loaded pages for infinite scroll
  useEffect(() => {
    if (data?.data) {
      if (page === 1) {
        setAccumulatedPhones(data.data);
      } else {
        setAccumulatedPhones((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const newItems = data.data.filter((p) => !existingIds.has(p.id));
          return [...prev, ...newItems];
        });
      }
    }
  }, [data, page]);

  // Intersection observer for automatic infinite scroll
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && data?.hasMore && !isFetching) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) observer.unobserve(currentTarget);
    };
  }, [data?.hasMore, isFetching]);

  const brandsList = ['ALL', ...availableBrands];

  return (
    <div className="space-y-6">
      {/* Controls & Search Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        {/* Database Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search phones across entire database..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-900 placeholder:text-slate-400"
          />
          {isFetching && (
            <Loader2 className="w-4 h-4 text-indigo-500 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
          )}
        </div>

        {/* Brand Filter */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-indigo-500 text-slate-700 font-medium cursor-pointer"
            >
              {brandsList.map((b) => (
                <option key={b} value={b}>
                  {b === 'ALL' ? 'All Brands' : b}
                </option>
              ))}
            </select>
          </div>

          {/* Add Phone Button */}
          <button
            onClick={onAddPhone}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs shadow-indigo-200 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Phone</span>
          </button>
        </div>
      </div>

      {/* Grid of Phone Cards */}
      {isLoading && page === 1 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs animate-pulse space-y-4"
            >
              <div className="w-full h-40 bg-slate-100 rounded-xl" />
              <div className="h-4 bg-slate-100 rounded-md w-3/4" />
              <div className="h-3 bg-slate-100 rounded-md w-1/2" />
            </div>
          ))}
        </div>
      ) : accumulatedPhones.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto mb-3">
            <Smartphone className="w-7 h-7" />
          </div>
          <h4 className="text-base font-bold text-slate-800">No phones found</h4>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {searchInput || selectedBrand !== 'ALL'
              ? 'No phones matched your search query in the database.'
              : 'Get started by creating your first phone model.'}
          </p>
          {!searchInput && selectedBrand === 'ALL' && (
            <button
              onClick={onAddPhone}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Your First Phone</span>
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {accumulatedPhones.map((phone) => (
              <div
                key={phone.id}
                className="group bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-200 shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden"
              >
                {/* Image Container */}
                <div className="relative w-full h-44 bg-gradient-to-b from-slate-50 to-slate-100/60 p-4 flex items-center justify-center border-b border-slate-100 overflow-hidden">
                  {phone.image ? (
                    <img
                      src={phone.image}
                      alt={phone.name}
                      className="max-h-full max-w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-300">
                      <Smartphone className="w-14 h-14 stroke-1" />
                      <span className="text-xs text-slate-400 mt-1 font-medium">No image</span>
                    </div>
                  )}

                  {/* Brand Badge */}
                  {phone.brand && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 backdrop-blur-xs text-indigo-700 border border-slate-200 shadow-2xs">
                      {phone.brand}
                    </span>
                  )}

                  {/* Cases Count & Stock Badge */}
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs flex items-center gap-1">
                    <Layers className="w-3 h-3" />
                    {phone.cases_count || 0} {phone.cases_count === 1 ? 'model' : 'models'} ·{' '}
                    {phone.total_stock ?? 0} in stock
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-base leading-snug group-hover:text-indigo-600 transition-colors">
                      {phone.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Added {new Date(phone.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onSelectPhoneForCases(phone)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <span>View Cases</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditPhone(phone)}
                        title="Edit phone"
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeletePhone(phone)}
                        title="Delete phone"
                        className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Infinite Scroll Sentinel & Loader */}
          <div ref={observerTarget} className="py-6 flex justify-center items-center">
            {isFetching && page > 1 && (
              <div className="inline-flex items-center gap-2 text-sm text-indigo-600 bg-white px-4 py-2 rounded-xl shadow-xs border border-slate-200">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading more phones...</span>
              </div>
            )}
            {!data?.hasMore && accumulatedPhones.length > 0 && (
              <p className="text-xs text-slate-400 font-medium">
                All {data?.total} phones loaded
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
};
