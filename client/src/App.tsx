import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  useGetStatsQuery,
  useGetAllPhonesListQuery,
  useDeletePhoneMutation,
  useDeleteCaseMutation,
} from './api/casesApi';
import { Navbar } from './components/Navbar';
import { StatsOverview } from './components/StatsOverview';
import { PhoneList } from './components/PhoneList';
import { CaseList } from './components/CaseList';
import { PhoneModal } from './components/PhoneModal';
import { CaseModal } from './components/CaseModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import type { Phone, Case } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'phones' | 'cases'>('phones');
  const [selectedPhoneFilter, setSelectedPhoneFilter] = useState<string | null>(null);

  // Overall database stats
  const { data: stats } = useGetStatsQuery();
  const totalPhones = stats?.totalPhones || 0;
  const totalCases = stats?.totalCases || 0;
  const totalStock = stats?.totalStock || 0;
  const lowStockCount = stats?.lowStockCount || 0;
  const availableBrands = stats?.brands || [];

  // All phones list for dropdown in modals
  const { data: allPhones = [] } = useGetAllPhonesListQuery();

  // Mutations
  const [deletePhone, { isLoading: isDeletingPhone }] = useDeletePhoneMutation();
  const [deleteCase, { isLoading: isDeletingCase }] = useDeleteCaseMutation();

  // Modal states
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [phoneToEdit, setPhoneToEdit] = useState<Phone | null>(null);

  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [caseToEdit, setCaseToEdit] = useState<Case | null>(null);
  const [defaultPhoneIdForCase, setDefaultPhoneIdForCase] = useState<string | undefined>(undefined);

  // Delete modal state
  const [deleteItem, setDeleteItem] = useState<{
    type: 'phone' | 'case';
    id: string;
    name: string;
  } | null>(null);

  // Handlers for Phone actions
  const handleOpenAddPhone = () => {
    setPhoneToEdit(null);
    setIsPhoneModalOpen(true);
  };

  const handleOpenEditPhone = (phone: Phone) => {
    setPhoneToEdit(phone);
    setIsPhoneModalOpen(true);
  };

  const handlePromptDeletePhone = (phone: Phone) => {
    setDeleteItem({
      type: 'phone',
      id: phone.id,
      name: phone.name,
    });
  };

  const handleSelectPhoneForCases = (phone: Phone) => {
    setSelectedPhoneFilter(phone.id);
    setActiveTab('cases');
  };

  // Handlers for Case actions
  const handleOpenAddCase = () => {
    setCaseToEdit(null);
    setDefaultPhoneIdForCase(selectedPhoneFilter || (allPhones[0]?.id ?? undefined));
    setIsCaseModalOpen(true);
  };

  const handleOpenEditCase = (caseItem: Case) => {
    setCaseToEdit(caseItem);
    setIsCaseModalOpen(true);
  };

  const handlePromptDeleteCase = (caseItem: Case) => {
    setDeleteItem({
      type: 'case',
      id: caseItem.id,
      name: caseItem.name,
    });
  };

  // Confirm delete handler
  const handleConfirmDelete = async () => {
    if (!deleteItem) return;

    try {
      if (deleteItem.type === 'phone') {
        await deletePhone(deleteItem.id).unwrap();
        toast.success(`Deleted phone "${deleteItem.name}" and its associated cases`);
        if (selectedPhoneFilter === deleteItem.id) {
          setSelectedPhoneFilter(null);
        }
      } else {
        await deleteCase(deleteItem.id).unwrap();
        toast.success(`Deleted case "${deleteItem.name}"`);
      }
      setDeleteItem(null);
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* Navbar Header (Confika) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        phonesCount={totalPhones}
        casesCount={totalCases}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Stats */}
        <StatsOverview
          totalPhones={totalPhones}
          totalCases={totalCases}
          totalStock={totalStock}
          lowStockCount={lowStockCount}
        />

        {/* Tab Content */}
        {activeTab === 'phones' ? (
          <PhoneList
            availableBrands={availableBrands}
            onAddPhone={handleOpenAddPhone}
            onEditPhone={handleOpenEditPhone}
            onDeletePhone={handlePromptDeletePhone}
            onSelectPhoneForCases={handleSelectPhoneForCases}
          />
        ) : (
          <CaseList
            phones={allPhones}
            selectedPhoneId={selectedPhoneFilter}
            onClearPhoneFilter={() => setSelectedPhoneFilter(null)}
            onSelectPhoneFilter={(id) => setSelectedPhoneFilter(id || null)}
            onAddCase={handleOpenAddCase}
            onEditCase={handleOpenEditCase}
            onDeleteCase={handlePromptDeleteCase}
          />
        )}
      </main>

      {/* Modals */}
      <PhoneModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        phoneToEdit={phoneToEdit}
      />

      <CaseModal
        isOpen={isCaseModalOpen}
        onClose={() => setIsCaseModalOpen(false)}
        caseToEdit={caseToEdit}
        defaultPhoneId={defaultPhoneIdForCase}
        phones={allPhones}
      />

      <DeleteConfirmModal
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteItem?.type === 'phone'
            ? `Delete "${deleteItem?.name}"?`
            : `Delete Case "${deleteItem?.name}"?`
        }
        message={
          deleteItem?.type === 'phone'
            ? 'Deleting this phone will also remove all cases associated with it. This action cannot be undone.'
            : 'Are you sure you want to permanently delete this phone case?'
        }
        isLoading={isDeletingPhone || isDeletingCase}
      />
    </div>
  );
}
