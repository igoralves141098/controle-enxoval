'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { DashboardSummary } from '@/components/DashboardSummary';
import { EmptyStateSeed } from '@/components/EmptyStateSeed';
import { EnvironmentCard } from '@/components/EnvironmentCard';
import { FilterBar } from '@/components/FilterBar';
import { Header } from '@/components/Header';
import { ConfirmDeleteModal } from '@/components/modals/ConfirmDeleteModal';
import { EnvironmentModal } from '@/components/modals/EnvironmentModal';
import { ImagePreviewModal } from '@/components/modals/ImagePreviewModal';
import { ItemModal, type ItemSubmitPayload } from '@/components/modals/ItemModal';
import { SubcategoryModal } from '@/components/modals/SubcategoryModal';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import { useEnxovalData } from '@/hooks/useEnxovalData';
import { compressImageToDataUrl } from '@/lib/image-compression';
import type { EnvironmentFormValues, SubcategoryFormValues } from '@/lib/schemas';
import { calculateTotals } from '@/lib/utils';
import {
  createEnvironment,
  createItem,
  createSubcategory,
  deleteEnvironmentCascade,
  deleteItem,
  deleteSubcategoryCascade,
  reorderEnvironments,
  reorderSubcategories,
  seedDefaultEnxoval,
  toggleItemPurchased,
  updateEnvironment,
  updateItem,
  updateSubcategory,
} from '@/services/enxoval.service';
import type {
  Environment,
  EnxovalItem,
  ItemFilterStatus,
  Subcategory,
} from '@/types/enxoval';

type DeleteTarget =
  | {
      kind: 'environment';
      environment: Environment;
      subcategoryCount: number;
      itemCount: number;
    }
  | {
      kind: 'subcategory';
      subcategory: Subcategory;
      itemCount: number;
    }
  | {
      kind: 'item';
      item: EnxovalItem;
    };

function EnxovalWorkspace() {
  const { householdId } = useAuth();
  const { environments, subcategories, items, loading, error } = useEnxovalData();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState<ItemFilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedEnvIds, setExpandedEnvIds] = useState<Record<string, boolean>>({});
  const [seeding, setSeeding] = useState(false);

  // Estados dos modais
  const [envModalState, setEnvModalState] = useState<{
    open: boolean;
    environment: Environment | null;
  }>({ open: false, environment: null });

  const [subModalState, setSubModalState] = useState<{
    open: boolean;
    subcategory: Subcategory | null;
    defaultEnvironmentId: string;
  }>({ open: false, subcategory: null, defaultEnvironmentId: '' });

  const [itemModalState, setItemModalState] = useState<{
    open: boolean;
    item: EnxovalItem | null;
    defaultEnvironmentId: string;
    defaultSubcategoryId: string;
  }>({
    open: false,
    item: null,
    defaultEnvironmentId: '',
    defaultSubcategoryId: '',
  });

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    name: string;
  } | null>(null);

  // Garante que novos ambientes iniciem expandidos por padrão
  useEffect(() => {
    if (environments.length === 0) return;
    setExpandedEnvIds((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const env of environments) {
        if (next[env.id] === undefined) {
          next[env.id] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [environments]);

  // Totais globais sempre calculados sobre todos os itens (sem interferência de filtro)
  const globalTotals = useMemo(() => calculateTotals(items), [items]);

  const filterCounts = useMemo(
    () => ({
      all: globalTotals.totalCount,
      pending: globalTotals.totalCount - globalTotals.purchasedCount,
      purchased: globalTotals.purchasedCount,
    }),
    [globalTotals]
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const hasActiveFilter = statusFilter !== 'all' || normalizedSearch.length > 0;

  // Mapas agrupados para lookup O(1)
  const subcategoriesByEnv = useMemo(() => {
    const map = new Map<string, Subcategory[]>();
    for (const sub of subcategories) {
      const list = map.get(sub.environmentId) ?? [];
      list.push(sub);
      map.set(sub.environmentId, list);
    }
    return map;
  }, [subcategories]);

  const allItemsByEnv = useMemo(() => {
    const map = new Map<string, EnxovalItem[]>();
    for (const item of items) {
      const list = map.get(item.environmentId) ?? [];
      list.push(item);
      map.set(item.environmentId, list);
    }
    return map;
  }, [items]);

  const allItemsBySub = useMemo(() => {
    const map = new Map<string, EnxovalItem[]>();
    for (const item of items) {
      const list = map.get(item.subcategoryId) ?? [];
      list.push(item);
      map.set(item.subcategoryId, list);
    }
    return map;
  }, [items]);

  const filteredItemsBySub = useMemo(() => {
    const map = new Map<string, EnxovalItem[]>();
    for (const item of items) {
      if (statusFilter === 'pending' && item.isPurchased) continue;
      if (statusFilter === 'purchased' && !item.isPurchased) continue;
      if (normalizedSearch) {
        const haystack = `${item.name} ${item.notes ?? ''}`.toLowerCase();
        if (!haystack.includes(normalizedSearch)) continue;
      }
      const list = map.get(item.subcategoryId) ?? [];
      list.push(item);
      map.set(item.subcategoryId, list);
    }
    return map;
  }, [items, statusFilter, normalizedSearch]);

  const visibleEnvironments = useMemo(() => {
    if (!hasActiveFilter) return environments;
    return environments.filter((env) => {
      const envSubs = subcategoriesByEnv.get(env.id) ?? [];
      return envSubs.some((sub) => (filteredItemsBySub.get(sub.id)?.length ?? 0) > 0);
    });
  }, [environments, hasActiveFilter, subcategoriesByEnv, filteredItemsBySub]);

  const allExpanded = useMemo(() => {
    if (visibleEnvironments.length === 0) return false;
    return visibleEnvironments.every((env) => expandedEnvIds[env.id] !== false);
  }, [visibleEnvironments, expandedEnvIds]);

  const handleToggleExpandAll = () => {
    const targetValue = !allExpanded;
    setExpandedEnvIds((prev) => {
      const next = { ...prev };
      for (const env of environments) {
        next[env.id] = targetValue;
      }
      return next;
    });
  };

  const handleSeedDefault = async () => {
    if (seeding || !householdId) return;
    setSeeding(true);
    try {
      const result = await seedDefaultEnxoval(householdId);
      if (result.created) {
        showToast('8 ambientes padrão e subclasses criados com sucesso!');
      } else {
        showToast('O enxoval já foi inicializado.', 'info');
      }
    } catch (err) {
      console.error(err);
      showToast('Erro ao criar estrutura inicial. Tente novamente.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  // ===========================================================================
  // Handlers de Ambientes
  // ===========================================================================
  const handleSaveEnvironment = async (values: EnvironmentFormValues) => {
    if (!householdId) return;
    try {
      if (envModalState.environment) {
        await updateEnvironment(householdId, envModalState.environment.id, {
          name: values.name,
          icon: values.icon,
          color: values.color,
        });
        showToast('Ambiente atualizado!');
      } else {
        const nextOrder =
          environments.length > 0
            ? Math.max(...environments.map((e) => e.order)) + 1
            : 0;
        const createdId = await createEnvironment(householdId, {
          name: values.name,
          icon: values.icon,
          color: values.color,
          order: nextOrder,
        });
        setExpandedEnvIds((prev) => ({ ...prev, [createdId]: true }));
        showToast('Ambiente criado!');
      }
      setEnvModalState({ open: false, environment: null });
    } catch (err) {
      console.error(err);
      showToast('Não foi possível salvar o ambiente.', 'error');
    }
  };

  const handleMoveEnvironment = async (
    environment: Environment,
    direction: 'up' | 'down'
  ) => {
    if (!householdId) return;
    const currentIndex = environments.findIndex((e) => e.id === environment.id);
    if (currentIndex === -1) return;
    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (swapIndex < 0 || swapIndex >= environments.length) return;

    const reordered = [...environments];
    const [removed] = reordered.splice(currentIndex, 1);
    reordered.splice(swapIndex, 0, removed);

    try {
      await reorderEnvironments(
        householdId,
        reordered.map((e) => e.id)
      );
    } catch (err) {
      console.error(err);
      showToast('Não foi possível reordenar o ambiente.', 'error');
    }
  };

  // ===========================================================================
  // Handlers de Subclasses
  // ===========================================================================
  const handleSaveSubcategory = async (values: SubcategoryFormValues) => {
    if (!householdId) return;
    try {
      if (subModalState.subcategory) {
        await updateSubcategory(householdId, subModalState.subcategory.id, {
          environmentId: values.environmentId,
          name: values.name,
          color: values.color,
        });
        showToast('Subclasse atualizada!');
      } else {
        const siblings = subcategoriesByEnv.get(values.environmentId) ?? [];
        const nextOrder =
          siblings.length > 0 ? Math.max(...siblings.map((s) => s.order)) + 1 : 0;
        await createSubcategory(householdId, {
          environmentId: values.environmentId,
          name: values.name,
          color: values.color,
          order: nextOrder,
        });
        setExpandedEnvIds((prev) => ({ ...prev, [values.environmentId]: true }));
        showToast('Subclasse criada!');
      }
      setSubModalState({ open: false, subcategory: null, defaultEnvironmentId: '' });
    } catch (err) {
      console.error(err);
      showToast('Não foi possível salvar a subclasse.', 'error');
    }
  };

  const handleMoveSubcategory = async (
    subcategory: Subcategory,
    direction: 'up' | 'down'
  ) => {
    if (!householdId) return;
    const siblings = subcategoriesByEnv.get(subcategory.environmentId) ?? [];
    const currentIndex = siblings.findIndex((s) => s.id === subcategory.id);
    if (currentIndex === -1) return;
    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (swapIndex < 0 || swapIndex >= siblings.length) return;

    const reordered = [...siblings];
    const [removed] = reordered.splice(currentIndex, 1);
    reordered.splice(swapIndex, 0, removed);

    try {
      await reorderSubcategories(
        householdId,
        reordered.map((s) => s.id)
      );
    } catch (err) {
      console.error(err);
      showToast('Não foi possível reordenar a subclasse.', 'error');
    }
  };

  // ===========================================================================
  // Handlers de Itens
  // ===========================================================================
  const handleSaveItem = async (payload: ItemSubmitPayload) => {
    if (!householdId) return;
    try {
      const existing = itemModalState.item;
      let imageUrl: string | null = existing?.imageUrl ?? null;

      if (payload.imageFile) {
        imageUrl = await compressImageToDataUrl(payload.imageFile);
      } else if (payload.externalImageUrl.trim()) {
        imageUrl = payload.externalImageUrl.trim();
      } else if (payload.removeExistingImage) {
        imageUrl = null;
      }

      if (existing) {
        await updateItem(householdId, existing.id, {
          environmentId: payload.environmentId,
          subcategoryId: payload.subcategoryId,
          name: payload.name,
          priceInCents: payload.priceInCents,
          isPurchased: payload.isPurchased,
          imageUrl,
          purchaseUrl: payload.purchaseUrl,
          notes: payload.notes,
        });
        showToast('Item atualizado!');
      } else {
        await createItem(householdId, {
          environmentId: payload.environmentId,
          subcategoryId: payload.subcategoryId,
          name: payload.name,
          priceInCents: payload.priceInCents,
          isPurchased: payload.isPurchased,
          imageUrl,
          purchaseUrl: payload.purchaseUrl,
          notes: payload.notes,
        });
        setExpandedEnvIds((prev) => ({ ...prev, [payload.environmentId]: true }));
        showToast('Item adicionado ao enxoval!');
      }

      setItemModalState({
        open: false,
        item: null,
        defaultEnvironmentId: '',
        defaultSubcategoryId: '',
      });
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : 'Não foi possível salvar o item.',
        'error'
      );
    }
  };

  const handleTogglePurchased = async (item: EnxovalItem) => {
    if (!householdId) return;
    try {
      await toggleItemPurchased(householdId, item.id, !item.isPurchased);
    } catch (err) {
      console.error(err);
      showToast('Não foi possível atualizar o status do item.', 'error');
    }
  };

  // ===========================================================================
  // Confirmação de Exclusão
  // ===========================================================================
  const handleConfirmDelete = async () => {
    if (!deleteTarget || !householdId) return;
    try {
      if (deleteTarget.kind === 'environment') {
        await deleteEnvironmentCascade(householdId, deleteTarget.environment.id);
        showToast(`Ambiente "${deleteTarget.environment.name}" excluído.`);
      } else if (deleteTarget.kind === 'subcategory') {
        await deleteSubcategoryCascade(householdId, deleteTarget.subcategory.id);
        showToast(`Subclasse "${deleteTarget.subcategory.name}" excluída.`);
      } else {
        await deleteItem(householdId, deleteTarget.item.id);
        showToast(`Item "${deleteTarget.item.name}" excluído.`);
      }
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      showToast('Erro ao excluir. Verifique sua conexão e tente novamente.', 'error');
    }
  };

  const deleteModalInfo = useMemo(() => {
    if (!deleteTarget) return { title: '', message: '', details: undefined };

    if (deleteTarget.kind === 'environment') {
      const { environment, subcategoryCount, itemCount } = deleteTarget;
      return {
        title: 'Excluir Ambiente',
        message: `Tem certeza que deseja excluir o ambiente "${environment.name}"?`,
        details:
          subcategoryCount > 0 || itemCount > 0
            ? `Esta ação também removerá permanentemente ${subcategoryCount} subclasse(s) e ${itemCount} item(ns) vinculados.`
            : 'Este ambiente está vazio.',
      };
    }

    if (deleteTarget.kind === 'subcategory') {
      const { subcategory, itemCount } = deleteTarget;
      return {
        title: 'Excluir Subclasse',
        message: `Tem certeza que deseja excluir a subclasse "${subcategory.name}"?`,
        details:
          itemCount > 0
            ? `Esta ação também removerá permanentemente ${itemCount} item(ns) desta subclasse.`
            : 'Esta subclasse está vazia.',
      };
    }

    return {
      title: 'Excluir Item',
      message: `Deseja remover "${deleteTarget.item.name}" do enxoval?`,
      details: undefined,
    };
  }, [deleteTarget]);

  const canCreateItem = environments.length > 0 && subcategories.length > 0;

  return (
    <div className="min-h-screen pb-14">
      <Header
        canCreateItem={canCreateItem}
        onNewItem={() => {
          const firstEnvId = environments[0]?.id ?? '';
          const firstSubId = (subcategoriesByEnv.get(firstEnvId) ?? [])[0]?.id ?? '';
          setItemModalState({
            open: true,
            item: null,
            defaultEnvironmentId: firstEnvId,
            defaultSubcategoryId: firstSubId,
          });
        }}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 pt-5 sm:px-6 sm:pt-6">
        {error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft p-4 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        ) : null}

        <DashboardSummary totals={globalTotals} />

        <FilterBar
          status={statusFilter}
          onStatusChange={setStatusFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          counts={filterCounts}
          onNewEnvironment={() => setEnvModalState({ open: true, environment: null })}
          allExpanded={allExpanded}
          onToggleExpandAll={handleToggleExpandAll}
          hasEnvironments={visibleEnvironments.length > 0}
        />

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((skeleton) => (
              <div
                key={skeleton}
                className="h-28 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
        ) : environments.length === 0 ? (
          <EmptyStateSeed
            seeding={seeding}
            onSeedDefault={() => void handleSeedDefault()}
            onCreateFirstEnvironment={() =>
              setEnvModalState({ open: true, environment: null })
            }
          />
        ) : visibleEnvironments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              Nenhum item encontrado com os filtros aplicados.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tente limpar a busca ou alternar para &quot;Todos&quot;.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleEnvironments.map((env, index) => (
              <EnvironmentCard
                key={env.id}
                environment={env}
                subcategories={subcategoriesByEnv.get(env.id) ?? []}
                allItemsInEnvironment={allItemsByEnv.get(env.id) ?? []}
                filteredItemsBySubcategory={filteredItemsBySub}
                allItemsBySubcategory={allItemsBySub}
                expanded={expandedEnvIds[env.id] !== false}
                onToggleExpand={(id) =>
                  setExpandedEnvIds((prev) => ({
                    ...prev,
                    [id]: prev[id] === false,
                  }))
                }
                canMoveUp={!hasActiveFilter && index > 0}
                canMoveDown={!hasActiveFilter && index < visibleEnvironments.length - 1}
                onMoveEnvironment={(targetEnv, direction) =>
                  void handleMoveEnvironment(targetEnv, direction)
                }
                onEditEnvironment={(targetEnv) =>
                  setEnvModalState({ open: true, environment: targetEnv })
                }
                onDeleteEnvironment={(targetEnv, subCount, itemCount) =>
                  setDeleteTarget({
                    kind: 'environment',
                    environment: targetEnv,
                    subcategoryCount: subCount,
                    itemCount,
                  })
                }
                onAddSubcategory={(environmentId) =>
                  setSubModalState({
                    open: true,
                    subcategory: null,
                    defaultEnvironmentId: environmentId,
                  })
                }
                onMoveSubcategory={(targetSub, direction) =>
                  void handleMoveSubcategory(targetSub, direction)
                }
                onEditSubcategory={(targetSub) =>
                  setSubModalState({
                    open: true,
                    subcategory: targetSub,
                    defaultEnvironmentId: targetSub.environmentId,
                  })
                }
                onDeleteSubcategory={(targetSub, itemCount) =>
                  setDeleteTarget({
                    kind: 'subcategory',
                    subcategory: targetSub,
                    itemCount,
                  })
                }
                onAddItem={(environmentId, subcategoryId) =>
                  setItemModalState({
                    open: true,
                    item: null,
                    defaultEnvironmentId: environmentId,
                    defaultSubcategoryId: subcategoryId,
                  })
                }
                onTogglePurchased={handleTogglePurchased}
                onEditItem={(targetItem) =>
                  setItemModalState({
                    open: true,
                    item: targetItem,
                    defaultEnvironmentId: targetItem.environmentId,
                    defaultSubcategoryId: targetItem.subcategoryId,
                  })
                }
                onDeleteItem={(targetItem) =>
                  setDeleteTarget({ kind: 'item', item: targetItem })
                }
                onPreviewImage={(url, name) => setPreviewImage({ url, name })}
                hasActiveFilter={hasActiveFilter}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modais de CRUD */}
      <EnvironmentModal
        open={envModalState.open}
        environment={envModalState.environment}
        onClose={() => setEnvModalState({ open: false, environment: null })}
        onSubmit={handleSaveEnvironment}
      />

      <SubcategoryModal
        open={subModalState.open}
        subcategory={subModalState.subcategory}
        defaultEnvironmentId={subModalState.defaultEnvironmentId}
        environments={environments}
        onClose={() =>
          setSubModalState({
            open: false,
            subcategory: null,
            defaultEnvironmentId: '',
          })
        }
        onSubmit={handleSaveSubcategory}
      />

      <ItemModal
        open={itemModalState.open}
        item={itemModalState.item}
        defaultEnvironmentId={itemModalState.defaultEnvironmentId}
        defaultSubcategoryId={itemModalState.defaultSubcategoryId}
        environments={environments}
        subcategories={subcategories}
        onClose={() =>
          setItemModalState({
            open: false,
            item: null,
            defaultEnvironmentId: '',
            defaultSubcategoryId: '',
          })
        }
        onSubmit={handleSaveItem}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title={deleteModalInfo.title}
        message={deleteModalInfo.message}
        details={deleteModalInfo.details}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <ImagePreviewModal
        open={Boolean(previewImage)}
        imageUrl={previewImage?.url ?? null}
        itemName={previewImage?.name ?? ''}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
}

export function EnxovalApp() {
  return (
    <AuthGuard>
      <EnxovalWorkspace />
    </AuthGuard>
  );
}
