import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Plus,
  Layers,
  Edit2,
  Trash2,
  Smartphone,
  X,
  Filter,
  Loader2,
} from 'lucide-react';
import { useGetCasesQuery } from '../api/casesApi';
import type { Case, Phone } from '../types';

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
  const [page, setPage] = useState(1);
  const [accumulatedCases, setAccumulatedCases] = useState<Case[]>([]);

  // Debounce search input for database query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Reset pagination when search or phone filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedPhoneId]);

  // Fetch paginated cases from database
  const { data, isLoading, isFetching } = useGetCasesQuery({
    search: debouncedSearch,
    phoneId: selectedPhoneId || undefined,
    page,
    limit: 12,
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

  return (
    <div className="space-y-6">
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

        {/* Dropdown phone filter (if not already locked by active banner) */}
        <div className="flex items-center gap-2">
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

      {/* Grid of Case Cards */}
      {isLoading && page === 1 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs animate-pulse space-y-3"
            >
              <div className="w-full h-36 bg-slate-100 rounded-xl" />
              <div className="h-4 bg-slate-100 rounded-md w-3/4" />
              <div className="h-3 bg-slate-100 rounded-md w-1/2" />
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
            {searchInput || selectedPhoneId
              ? 'No cases match your search query in the database.'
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {accumulatedCases.map((c) => (
              <div
                key={c.id}
                className="group bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-200 shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden"
              >
                {/* Image Preview Container */}
                <div className="relative w-full h-40 bg-gradient-to-b from-slate-50 to-slate-100/60 p-4 flex items-center justify-center border-b border-slate-100 overflow-hidden">
                  {c.image ? (
                    <img
                      src={c.image}
                      alt={c.name}
                      className="max-h-full max-w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-300">
                      <Layers className="w-12 h-12 stroke-1" />
                      <span className="text-xs text-slate-400 mt-1 font-medium">No image</span>
                    </div>
                  )}

                  {/* Phone Compatibility Tag */}
                  <span className="absolute top-3 left-3 max-w-[80%] truncate px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 backdrop-blur-xs text-slate-700 border border-slate-200 shadow-2xs flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-indigo-500 shrink-0" />
                    <span className="truncate">{c.phone_name || 'Phone'}</span>
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-indigo-600 transition-colors">
                      {c.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Added {new Date(c.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEditCase(c)}
                      title="Edit case"
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteCase(c)}
                      title="Delete case"
                      className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
