import React, { useMemo, useState } from 'react';
import {
  Check,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Ticket as TicketIcon,
  Trash2,
  UserCheck,
  UserMinus,
  X,
} from 'lucide-react';
import { AppCopy } from '../i18n';
import { AssignableRole, PromoCodeItem, RoleManagedUser, StaffRole } from '../types';

interface RoleManagementPanelProps {
  copy: AppCopy['support']['staff'];
  currentRole: 'owner' | 'admin';
  currentUserId: string;
  users: RoleManagedUser[];
  onAssignRole: (payload: {
    login?: string;
    userId?: string;
    role: AssignableRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  promoCodes?: PromoCodeItem[];
  onCreatePromoCode?: (payload: {
    code: string;
    discountPercent: number;
    maxUses?: number | null;
    active?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  onUpdatePromoCode?: (
    id: string,
    payload: {
      code?: string;
      discountPercent?: number;
      maxUses?: number | null;
      active?: boolean;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeletePromoCode?: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

const SUPER_OWNER_LOGIN = 'yes1rrr';

export default function RoleManagementPanel({
  copy,
  currentRole,
  currentUserId,
  users,
  onAssignRole,
  promoCodes = [],
  onCreatePromoCode,
  onUpdatePromoCode,
  onDeletePromoCode,
}: RoleManagementPanelProps) {
  const [targetLogin, setTargetLogin] = useState<string>('');
  const [targetRole, setTargetRole] = useState<AssignableRole>('staff');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Owner promo codes state
  const [newPromoCode, setNewPromoCode] = useState<string>('');
  const [newPromoDiscount, setNewPromoDiscount] = useState<string>('10');
  const [newPromoMaxUses, setNewPromoMaxUses] = useState<string>('');
  const [promoError, setPromoError] = useState<string>('');
  const [promoSuccess, setPromoSuccess] = useState<string>('');
  const [promoBusyKey, setPromoBusyKey] = useState<string | null>(null);

  const [editingPromoId, setEditingPromoId] = useState<string | null>(null);
  const [editPromoCode, setEditPromoCode] = useState<string>('');
  const [editPromoDiscount, setEditPromoDiscount] = useState<string>('');
  const [editPromoMaxUses, setEditPromoMaxUses] = useState<string>('');
  const [editPromoActive, setEditPromoActive] = useState<boolean>(true);

  const availableRoleOptions: { value: AssignableRole; label: string }[] = useMemo(() => {
    if (currentRole === 'owner') {
      return [
        { value: 'owner', label: copy.roles.owner },
        { value: 'admin', label: copy.roles.admin },
        { value: 'staff', label: copy.roles.staff },
        { value: 'user', label: copy.roles.user },
      ];
    }
    return [
      { value: 'staff', label: copy.roles.staff },
      { value: 'user', label: copy.roles.user },
    ];
  }, [currentRole, copy.roles]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.login.toLowerCase().includes(q) || u.nickname.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const getRoleDisplayLabel = (role?: StaffRole) => {
    if (!role) return copy.roles.user;
    return copy.roles[role];
  };

  const canModifyUser = (user: RoleManagedUser): boolean => {
    if (user.id === currentUserId) return false;
    if (user.login.toLowerCase() === SUPER_OWNER_LOGIN) return false;
    if (currentRole === 'admin' && (user.role === 'owner' || user.role === 'admin')) {
      return false;
    }
    return true;
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanLogin = targetLogin.trim();
    if (!cleanLogin) {
      setErrorMsg(copy.assignLoginPlaceholder);
      return;
    }

    setBusyKey('form');
    try {
      const res = await onAssignRole({ login: cleanLogin, role: targetRole });
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Error');
        return;
      }
      setTargetLogin('');
      setSuccessMsg(copy.assignSuccess);
    } finally {
      setBusyKey(null);
    }
  };

  const handleInlineRoleChange = async (userId: string, role: AssignableRole) => {
    setErrorMsg('');
    setSuccessMsg('');
    setBusyKey(userId);
    try {
      const res = await onAssignRole({ userId, role });
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Error');
        return;
      }
      setSuccessMsg(copy.assignSuccess);
    } finally {
      setBusyKey(null);
    }
  };

  const handleCreatePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreatePromoCode) return;
    setPromoError('');
    setPromoSuccess('');

    const cleanCode = newPromoCode.trim().toUpperCase();
    const discountNum = Number(newPromoDiscount);
    const maxUsesNum =
      newPromoMaxUses.trim() === '' ? null : Number(newPromoMaxUses.trim());

    setPromoBusyKey('create');
    try {
      const res = await onCreatePromoCode({
        code: cleanCode,
        discountPercent: discountNum,
        maxUses: maxUsesNum,
        active: true,
      });
      if (!res.ok) {
        setPromoError(res.error ?? 'Error');
        return;
      }
      setNewPromoCode('');
      setNewPromoDiscount('10');
      setNewPromoMaxUses('');
      setPromoSuccess(copy.promos.createdSuccess);
    } finally {
      setPromoBusyKey(null);
    }
  };

  const startEditPromo = (promo: PromoCodeItem) => {
    setPromoError('');
    setPromoSuccess('');
    setEditingPromoId(promo.id);
    setEditPromoCode(promo.code);
    setEditPromoDiscount(String(promo.discountPercent));
    setEditPromoMaxUses(
      typeof promo.maxUses === 'number' && promo.maxUses > 0 ? String(promo.maxUses) : ''
    );
    setEditPromoActive(promo.active);
  };

  const handleSaveEditPromo = async (id: string) => {
    if (!onUpdatePromoCode) return;
    setPromoError('');
    setPromoSuccess('');
    setPromoBusyKey(id);
    try {
      const res = await onUpdatePromoCode(id, {
        code: editPromoCode.trim().toUpperCase(),
        discountPercent: Number(editPromoDiscount),
        maxUses: editPromoMaxUses.trim() === '' ? null : Number(editPromoMaxUses.trim()),
        active: editPromoActive,
      });
      if (!res.ok) {
        setPromoError(res.error ?? 'Error');
        return;
      }
      setEditingPromoId(null);
      setPromoSuccess(copy.promos.updatedSuccess);
    } finally {
      setPromoBusyKey(null);
    }
  };

  const handleTogglePromoActive = async (promo: PromoCodeItem) => {
    if (!onUpdatePromoCode) return;
    setPromoError('');
    setPromoSuccess('');
    setPromoBusyKey(promo.id);
    try {
      const res = await onUpdatePromoCode(promo.id, { active: !promo.active });
      if (!res.ok) {
        setPromoError(res.error ?? 'Error');
        return;
      }
      setPromoSuccess(copy.promos.updatedSuccess);
    } finally {
      setPromoBusyKey(null);
    }
  };

  const handleDeletePromo = async (id: string) => {
    if (!onDeletePromoCode) return;
    setPromoError('');
    setPromoSuccess('');
    setPromoBusyKey(id);
    try {
      const res = await onDeletePromoCode(id);
      if (!res.ok) {
        setPromoError(res.error ?? 'Error');
      }
    } finally {
      setPromoBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-[#191B1F] border border-[#B4FF00]/40 rounded-sm p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#B4FF00] shrink-0" />
              <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
                {copy.teamTitle}
              </h2>
            </div>
            <p className="text-xs text-[#8E939D]">
              {currentRole === 'owner' ? copy.assignHintOwner : copy.assignHintAdmin}
            </p>
          </div>
          <span className="font-[var(--font-mono)] text-xs text-[#8E939D] tabular-nums shrink-0">
            {users.length}
          </span>
        </div>

        {/* Assign Role By Login Form */}
        <form
          onSubmit={handleAssignSubmit}
          className="bg-[#141519] border border-[#262930] rounded-sm p-4 space-y-4"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-[#B4FF00]">
            {copy.assignTitle}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5 space-y-1">
              <label className="block text-xs text-[#B4B9C2]">{copy.loginLabel}</label>
              <input
                type="text"
                list="robpay-role-users-datalist"
                value={targetLogin}
                onChange={(e) => {
                  setTargetLogin(e.target.value);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                placeholder={copy.assignLoginPlaceholder}
                className="w-full bg-[#111215] border border-[#262930] rounded-sm px-3 py-2 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
              <datalist id="robpay-role-users-datalist">
                {users.filter(canModifyUser).map((u) => (
                  <option key={u.id} value={u.login}>
                    {u.nickname} ({getRoleDisplayLabel(u.role)})
                  </option>
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-4 space-y-1">
              <label className="block text-xs text-[#B4B9C2]">{copy.roleLabel}</label>
              <select
                value={targetRole}
                onChange={(e) => {
                  setTargetRole(e.target.value as AssignableRole);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="w-full bg-[#111215] border border-[#262930] rounded-sm px-3 py-2 text-sm text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
              >
                {availableRoleOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={busyKey === 'form'}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{copy.assignBtn}</span>
              </button>
            </div>
          </div>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
          {successMsg && <p className="text-xs text-[#B4FF00]">{successMsg}</p>}
        </form>

        {/* Registered Users List */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B4B9C2]">
              {copy.usersListTitle}
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#5C616B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full bg-[#141519] border border-[#262930] rounded-sm pl-8 pr-3 py-1.5 text-xs text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
              />
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="border border-[#252830] rounded-sm bg-[#141519] p-5 text-center text-xs text-[#8E939D]">
              {copy.usersEmpty}
            </div>
          ) : (
            <div className="divide-y divide-[#23262E] border border-[#252830] rounded-sm bg-[#141519]">
              {filteredUsers.map((user) => {
                const editable = canModifyUser(user);
                const isSelf = user.id === currentUserId;
                const isSuperOwner = user.login.toLowerCase() === SUPER_OWNER_LOGIN;
                const currentValue: AssignableRole = user.role ?? 'user';

                return (
                  <div
                    key={user.id}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="font-semibold text-[#F4F5F7] truncate">{user.nickname}</span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="font-[var(--font-mono)] text-xs text-[#8E939D]">
                        @{user.login}
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          user.role === 'owner'
                            ? 'text-[#B4FF00]'
                            : user.role === 'admin'
                              ? 'text-amber-300'
                              : user.role === 'staff'
                                ? 'text-sky-300'
                                : 'text-[#8E939D]'
                        }`}
                      >
                        {getRoleDisplayLabel(user.role)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isSelf ? (
                        <span className="text-xs text-[#8E939D]">{copy.selfLabel}</span>
                      ) : isSuperOwner ? (
                        <span className="text-xs font-medium text-[#B4FF00]">
                          {copy.protectedOwnerLabel}
                        </span>
                      ) : editable ? (
                        <>
                          <select
                            aria-label={`${copy.roleLabel}: ${user.login}`}
                            value={currentValue}
                            disabled={busyKey === user.id}
                            onChange={(e) =>
                              handleInlineRoleChange(user.id, e.target.value as AssignableRole)
                            }
                            className="bg-[#111215] border border-[#2A2D35] rounded-sm px-2.5 py-1.5 text-xs text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00] disabled:opacity-50"
                          >
                            {availableRoleOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          {user.role && (
                            <button
                              type="button"
                              disabled={busyKey === user.id}
                              onClick={() => handleInlineRoleChange(user.id, 'user')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#191B1F] border border-[#2A2D35] hover:border-red-400 text-xs text-[#8E939D] hover:text-red-400 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <UserMinus className="w-3.5 h-3.5" />
                              <span>{copy.removeRoleBtn}</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-[#8E939D]">
                          {getRoleDisplayLabel(user.role)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Owner-only Promo Codes Section */}
      {currentRole === 'owner' && onCreatePromoCode && onUpdatePromoCode && onDeletePromoCode && (
        <section className="bg-[#191B1F] border border-[#B4FF00]/40 rounded-sm p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <TicketIcon className="w-4 h-4 text-[#B4FF00] shrink-0" />
                <h2 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
                  {copy.promos.sectionTitle}
                </h2>
              </div>
              <p className="text-xs text-[#8E939D]">{copy.promos.sectionDesc}</p>
            </div>
            <span className="font-[var(--font-mono)] text-xs text-[#8E939D] tabular-nums shrink-0">
              {promoCodes.length}
            </span>
          </div>

          {/* Create Promo Form */}
          <form
            onSubmit={handleCreatePromoSubmit}
            className="bg-[#141519] border border-[#262930] rounded-sm p-4 space-y-4"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-[#B4FF00]">
              {copy.promos.createTitle}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-4 space-y-1">
                <label className="block text-xs text-[#B4B9C2]">{copy.promos.codeLabel}</label>
                <input
                  type="text"
                  value={newPromoCode}
                  onChange={(e) => {
                    setNewPromoCode(e.target.value.toUpperCase());
                    setPromoError('');
                    setPromoSuccess('');
                  }}
                  placeholder={copy.promos.codePlaceholder}
                  className="w-full bg-[#111215] border border-[#262930] rounded-sm px-3 py-2 text-sm font-[var(--font-mono)] uppercase text-[#F4F5F7] placeholder-[#5C616B] focus:outline-none focus:border-[#B4FF00]"
                />
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="block text-xs text-[#B4B9C2]">{copy.promos.discountLabel}</label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={newPromoDiscount}
                  onChange={(e) => {
                    setNewPromoDiscount(e.target.value);
                    setPromoError('');
                    setPromoSuccess('');
                  }}
                  className="w-full bg-[#111215] border border-[#262930] rounded-sm px-3 py-2 text-sm font-[var(--font-mono)] text-[#F4F5F7] tabular-nums focus:outline-none focus:border-[#B4FF00]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs text-[#B4B9C2]">{copy.promos.maxUsesLabel}</label>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={newPromoMaxUses}
                  onChange={(e) => {
                    setNewPromoMaxUses(e.target.value);
                    setPromoError('');
                    setPromoSuccess('');
                  }}
                  placeholder={copy.promos.maxUsesPlaceholder}
                  className="w-full bg-[#111215] border border-[#262930] rounded-sm px-3 py-2 text-sm font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] tabular-nums focus:outline-none focus:border-[#B4FF00]"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={promoBusyKey === 'create'}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{copy.promos.createBtn}</span>
                </button>
              </div>
            </div>

            {promoError && <p className="text-xs text-red-400">{promoError}</p>}
            {promoSuccess && <p className="text-xs text-[#B4FF00]">{promoSuccess}</p>}
          </form>

          {/* Existing Promo Codes List */}
          {promoCodes.length === 0 ? (
            <div className="border border-[#252830] rounded-sm bg-[#141519] p-5 text-center text-xs text-[#8E939D]">
              {copy.promos.emptyList}
            </div>
          ) : (
            <div className="divide-y divide-[#23262E] border border-[#252830] rounded-sm bg-[#141519]">
              {promoCodes.map((promo) => {
                const isEditing = editingPromoId === promo.id;
                const isBusy = promoBusyKey === promo.id;

                if (isEditing) {
                  return (
                    <div key={promo.id} className="p-4 space-y-3 bg-[#17191E]">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-4 space-y-1">
                          <label className="block text-[11px] text-[#B4B9C2]">
                            {copy.promos.codeLabel}
                          </label>
                          <input
                            type="text"
                            value={editPromoCode}
                            onChange={(e) => setEditPromoCode(e.target.value.toUpperCase())}
                            className="w-full bg-[#111215] border border-[#2A2D35] rounded-sm px-2.5 py-1.5 text-xs font-[var(--font-mono)] uppercase text-[#F4F5F7] focus:outline-none focus:border-[#B4FF00]"
                          />
                        </div>
                        <div className="sm:col-span-2 space-y-1">
                          <label className="block text-[11px] text-[#B4B9C2]">
                            {copy.promos.discountLabel}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={90}
                            value={editPromoDiscount}
                            onChange={(e) => setEditPromoDiscount(e.target.value)}
                            className="w-full bg-[#111215] border border-[#2A2D35] rounded-sm px-2.5 py-1.5 text-xs font-[var(--font-mono)] text-[#F4F5F7] tabular-nums focus:outline-none focus:border-[#B4FF00]"
                          />
                        </div>
                        <div className="sm:col-span-3 space-y-1">
                          <label className="block text-[11px] text-[#B4B9C2]">
                            {copy.promos.maxUsesLabel}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={100000}
                            value={editPromoMaxUses}
                            onChange={(e) => setEditPromoMaxUses(e.target.value)}
                            placeholder={copy.promos.maxUsesPlaceholder}
                            className="w-full bg-[#111215] border border-[#2A2D35] rounded-sm px-2.5 py-1.5 text-xs font-[var(--font-mono)] text-[#F4F5F7] placeholder-[#5C616B] tabular-nums focus:outline-none focus:border-[#B4FF00]"
                          />
                        </div>
                        <div className="sm:col-span-3 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditPromoActive((prev) => !prev)}
                            className={`px-2.5 py-1.5 rounded-sm border text-xs font-medium transition-colors cursor-pointer ${
                              editPromoActive
                                ? 'bg-[#B4FF00]/12 border-[#B4FF00] text-[#B4FF00]'
                                : 'bg-[#111215] border-[#2A2D35] text-[#8E939D]'
                            }`}
                          >
                            {editPromoActive ? copy.promos.activeLabel : copy.promos.pausedLabel}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPromoId(null)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#191B1F] border border-[#2A2D35] text-xs text-[#8E939D] hover:text-[#F4F5F7] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{copy.promos.cancelBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveEditPromo(promo.id)}
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] disabled:opacity-50 text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{copy.promos.saveBtn}</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={promo.id}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="font-[var(--font-mono)] font-bold text-[#B4FF00]">
                        {promo.code}
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="font-[var(--font-mono)] font-semibold text-[#F4F5F7] tabular-nums">
                        -{promo.discountPercent}%
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span className="text-xs text-[#8E939D] tabular-nums">
                        {copy.promos.usesLabel}: {promo.usedCount} /{' '}
                        {typeof promo.maxUses === 'number' && promo.maxUses > 0
                          ? promo.maxUses
                          : copy.promos.unlimitedLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#5C616B]">
                        ·
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          promo.active ? 'text-[#B4FF00]' : 'text-[#8E939D]'
                        }`}
                      >
                        {promo.active ? copy.promos.activeLabel : copy.promos.pausedLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTogglePromoActive(promo)}
                        className="px-2.5 py-1 rounded-sm bg-[#191B1F] border border-[#2A2D35] hover:border-[#B4FF00] text-xs text-[#B4B9C2] hover:text-[#B4FF00] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {promo.active ? copy.promos.pausedLabel : copy.promos.activeLabel}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEditPromo(promo)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#191B1F] border border-[#2A2D35] hover:border-[#B4FF00] text-xs text-[#E4E6EB] hover:text-[#B4FF00] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>{copy.promos.editBtn}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeletePromo(promo.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#191B1F] border border-[#2A2D35] hover:border-red-400 text-xs text-[#8E939D] hover:text-red-400 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{copy.promos.deleteBtn}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
