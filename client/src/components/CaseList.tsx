import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Plus,
  Minus,
  Layers,
  Edit2,
  Trash2,
  Smartphone,
  X,
  Filter,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useGetCasesQuery, useAdjustCaseStockMutation } from '../api/casesApi';
import type { Case, Phone } from '../types';

const LOW_STOCK_THRESHOLD = 5;

interface CaseListProps {
  phones: Phone[];
  selectedPhoneId?: string | null;
  onClearPhoneFilter: () => void;
  onSelectPhoneFilter: (phoneId: string) => void;
  onAddCase: () => void;
  onEditCase: (caseItem: Case) => void;
  onDeleteCase: (caseItem: Case) => void;
}

export const CaseList: React.FC<CaseListProps> = ({
  phones,
  selectedPhoneId,
  onClearPhoneFilter,
  onSelectPhoneFilter,
  onAddCase,
  onEditCase,
  onDeleteCase,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [accumulatedCases, setAccumulatedCases] = useState<Case[]>([]);

  const [adjustCaseStock] = useAdjustCaseStockMutation();

  // Debounce search input for database query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Reset pagination when search, phone filter, or low-stock filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedPhoneId, lowStockOnly]);

  // Fetch paginated cases from database
  const { data, isLoading, isFetching } = useGetCasesQuery({
    search: debouncedSearch,
    phoneId: selectedPhoneId || undefined,
    lowStock: lowStockOnly || undefined,
    page,
    limit: 20,
  });

  // Accumulate cases for infinite scroll
  useEffect(() => {
    if (data?.data) {
      if (page === 1) {
        setAccumulatedCases(data.data);
      } else {
        setAccumulatedCases((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const newItems = data.data.filter((c) => !existingIds.has(c.id));
          return [...prev, ...newItems];
        });
      }
    }
  }, [data, page]);

  // Infinite scroll intersection observer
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

  const activePhone = useMemo(() => {
    if (!selectedPhoneId) return null;
    return phones.find((p) => p.id === selectedPhoneId) || null;
  }, [selectedPhoneId, phones]);

  const handleAdjustStock = async (caseItem: Case, delta: number) => {
    const currentQty = caseItem.quantity ?? 0;
    if (delta < 0 && currentQty <= 0) return;

    const nextQty = Math.max(0, currentQty + delta);

    // Optimistic update in local list so multi-page items update immediately
    setAccumulatedCases((prev) =>
      prev.map((c) => (c.id === caseItem.id ? { ...c, quantity: nextQty } : c))
    );

    try {
      await adjustCaseStock({ id: caseItem.id, delta }).unwrap();
    } catch (err: any) {
      // Revert on failure
      setAccumulatedCases((prev) =>
        prev.map((c) => (c.id === caseItem.id ? { ...c, quantity: currentQty } : c))
      );
      toast.error(err?.data?.message || 'Failed to update stock');
    }
  };

  const getStockBadge = (qty: number) => {
    if (qty <= 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          Out of stock
        </span>
      );
    }
    if (qty <= LOW_STOCK_THRESHOLD) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <AlertTriangle className="w-3 h-3" />
          Low stock
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        In stock
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Active Phone Filter Banner */}
      {activePhone && (
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200/80 rounded-2xl p-4 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-2xs">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                  Filtered By Phone
                </span>
                <span className="text-xs bg-indigo-100/70 text-indigo-800 px-2 py-0.5 rounded-full font-medium">
                  {data?.total ?? 0} {data?.total === 1 ? 'case' : 'cases'} total
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{activePhone.name}</h3>
            </div>
          </div>
          <button
            onClick={onClearPhoneFilter}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 shadow-2xs transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Show All Cases</span>
          </button>
        </div>
      )}

      {/* Controls & Search Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        {/* Database Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search cases by model or phone name across database..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-900 placeholder:text-slate-400"
          />
          {isFetching && (
            <Loader2 className="w-4 h-4 text-indigo-500 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
          )}
        </div>

        {/* Filters & Add Button */}
        <div className="flex items-center gap-2 flex-wrap">
          {!activePhone && (
            <div className="relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={selectedPhoneId || ''}
                onChange={(e) => onSelectPhoneFilter(e.target.value)}
                className="pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-indigo-500 text-slate-700 font-medium cursor-pointer"
              >
                <option value="">All Phones</option>
                {phones.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Low Stock Filter Toggle */}
          <button
            type="button"
            onClick={() => setLowStockOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-xl border transition-colors ${
              lowStockOnly
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Low Stock</span>
          </button>

          {/* Add Case Button */}
          <button
            onClick={onAddCase}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs shadow-indigo-200 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Case</span>
          </button>
        </div>
      </div>

      {/* 2-Column Split Horizontal Stock Cards */}
      {isLoading && page === 1 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-white rounded-xl p-3 border border-slate-200/80 shadow-xs animate-pulse flex items-center gap-3.5"
            >
              <div className="w-16 h-16 bg-slate-100 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-100 rounded-md w-2/3" />
                <div className="h-3 bg-slate-100 rounded-md w-1/2" />
              </div>
              <div className="w-24 h-8 bg-slate-100 rounded-lg shrink-0" />
            </div>
          ))}
        </div>
      ) : accumulatedCases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto mb-3">
            <Layers className="w-7 h-7" />
          </div>
          <h4 className="text-base font-bold text-slate-800">No cases found</h4>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {searchInput || selectedPhoneId || lowStockOnly
              ? 'No cases match your current search or filter.'
              : 'Add your first phone case to this catalog.'}
          </p>
          <button
            onClick={onAddCase}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Case</span>
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {accumulatedCases.map((c) => {
              const qty = c.quantity ?? 0;
              const isLow = qty <= LOW_STOCK_THRESHOLD;

              return (
                <div
                  key={c.id}
                  className={`group bg-white rounded-xl border p-3 shadow-xs hover:shadow-sm transition-all flex items-center gap-3.5 ${
                    qty === 0
                      ? 'border-rose-200/90 hover:border-rose-300'
                      : isLow
                      ? 'border-amber-200/90 hover:border-amber-300'
                      : 'border-slate-200/80 hover:border-indigo-200'
                  }`}
                >
                  {/* Left: Compact Product Thumbnail */}
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-lg bg-slate-50 border border-slate-100 shrink-0 flex items-center justify-center overflow-hidden p-1.5">
                    {c.image ? (
                      <img
                        src={c.image}
                        alt={c.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Layers className="w-7 h-7 text-slate-300 stroke-1.5" />
                    )}
                  </div>

                  {/* Middle: Product Info & Stock Status */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-900 text-sm truncate group-hover:text-indigo-600 transition-colors">
                        {c.name}
                      </h4>
                      {getStockBadge(qty)}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 truncate">
                      <Smartphone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate font-medium">{c.phone_name || 'Phone'}</span>
                    </div>
                  </div>

                  {/* Right: Stock Stepper & Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Stock Quantity Control (- qty +) */}
                    <div className="inline-flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(c, -1)}
                        disabled={qty <= 0}
                        title="Decrease stock"
                        className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-rose-600 hover:shadow-2xs disabled:opacity-35 disabled:pointer-events-none transition-all"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span
                        className={`min-w-[2rem] text-center text-xs font-bold tabular-nums px-1 ${
                          qty === 0
                            ? 'text-rose-600'
                            : isLow
                            ? 'text-amber-700'
                            : 'text-slate-800'
                        }`}
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(c, 1)}
                        title="Increase stock"
                        className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-emerald-600 hover:shadow-2xs transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Edit & Delete Buttons */}
                    <div className="flex items-center gap-0.5 border-l border-slate-100 pl-1.5">
                      <button
                        onClick={() => onEditCase(c)}
                        title="Edit case"
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteCase(c)}
                        title="Delete case"
                        className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Infinite Scroll Sentinel & Loader */}
          <div ref={observerTarget} className="py-6 flex justify-center items-center">
            {isFetching && page > 1 && (
              <div className="inline-flex items-center gap-2 text-sm text-indigo-600 bg-white px-4 py-2 rounded-xl shadow-xs border border-slate-200">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading more cases...</span>
              </div>
            )}
            {!data?.hasMore && accumulatedCases.length > 0 && (
              <p className="text-xs text-slate-400 font-medium">
                All {data?.total} cases loaded
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
};
