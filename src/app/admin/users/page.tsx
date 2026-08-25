"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SEARCH_DEBOUNCE_MS, useDebounce } from "@/lib/hooks";
import { api, type AuthUser } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber } from "@/lib/format";
import {
  ADMIN_NAV,
  type AdminNavKey,
} from "@/lib/admin-nav";
import {
  AdminBadge,
  AdminInput,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
} from "@/components/admin/AdminUi";

type Role = "USER" | "ADMIN" | "SUPPORT" | "ACCOUNTANT";

const ROLE_LABELS: Record<Role, string> = {
  USER: "کاربر",
  ADMIN: "ادمین",
  SUPPORT: "پشتیبانی",
  ACCOUNTANT: "حسابدار",
};

type AdminUser = AuthUser & {
  role: Role;
  createdAt?: string;
  permissions?: string[];
};

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, SEARCH_DEBOUNCE_MS);
  const [roleFilter, setRoleFilter] = useState("");

  const load = useCallback(() => {
    void api<AdminUser[]>("/admin/users")
      .then(setItems)
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = debouncedQ.trim();
    return items.filter((user) => {
      if (roleFilter && user.role !== roleFilter) return false;
      if (!term) return true;
      return (
        user.phone.includes(term) ||
        (user.name || "").includes(term) ||
        (user.email || "").includes(term)
      );
    });
  }, [items, debouncedQ, roleFilter]);

  const patch = async (
    id: string,
    body: Partial<{
      role: Role;
      isActive: boolean;
      permissions: string[];
    }>
  ) => {
    setError("");
    try {
      await api(`/admin/users/${id}`, { method: "PATCH", body });
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const togglePermission = (user: AdminUser, key: AdminNavKey) => {
    const current = user.permissions ?? [];
    const next = current.includes(key)
      ? current.filter((p) => p !== key)
      : [...current, key];
    void patch(user.id, { permissions: next });
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      ALL: items.length,
      USER: 0,
      ADMIN: 0,
      SUPPORT: 0,
      ACCOUNTANT: 0,
      ACTIVE: 0,
      INACTIVE: 0,
    };
    for (const user of items) {
      map[user.role] = (map[user.role] ?? 0) + 1;
      if (user.isActive) map.ACTIVE += 1;
      else map.INACTIVE += 1;
    }
    return map;
  }, [items]);

  return (
    <div>
      <AdminPageHeader
        title="کاربران"
        description={`${formatNumber(items.length)} کاربر — نقش‌ها: کاربر، ادمین، پشتیبانی، حسابدار`}
      />
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "کل کاربران", value: counts.ALL },
          { label: "فعال", value: counts.ACTIVE },
          {
            label: "ادمین / پرسنل",
            value: counts.ADMIN + counts.SUPPORT + counts.ACCOUNTANT,
          },
          { label: "غیرفعال", value: counts.INACTIVE },
        ].map((card) => (
          <AdminPanel key={card.label} className="p-4">
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {formatNumber(card.value)}
            </p>
          </AdminPanel>
        ))}
      </div>

      <div className="space-y-4">
        <AdminPanel>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminInput
              label="جستجو"
              placeholder="نام / موبایل / ایمیل..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <AdminSelect
              label="نقش"
              value={roleFilter}
              onValueChange={setRoleFilter}
              options={[
                { value: "", label: "همه نقش‌ها" },
                ...(Object.keys(ROLE_LABELS) as Role[]).map((role) => ({
                  value: role,
                  label: ROLE_LABELS[role],
                })),
              ]}
            />
          </div>
        </AdminPanel>

        <AdminPanel className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-sm">
              <thead className="border-b border-border bg-muted/50 text-right text-muted-foreground">
                <tr>
                  <th className="p-4 text-right font-medium">موبایل</th>
                  <th className="p-4 text-right font-medium">نام</th>
                  <th className="p-4 text-right font-medium">ایمیل</th>
                  <th className="p-4 text-right font-medium">نقش</th>
                  <th className="p-4 text-right font-medium">دسترسی پنل</th>
                  <th className="p-4 text-right font-medium">وضعیت</th>
                  <th className="p-4 text-right font-medium">عضویت</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border hover:bg-muted/40"
                  >
                    <td className="p-4 text-right" dir="ltr">
                      {user.phone}
                    </td>
                    <td className="p-4 text-right">{user.name || "—"}</td>
                    <td
                      className="p-4 text-right text-muted-foreground"
                      dir="ltr"
                    >
                      {user.email || "—"}
                    </td>
                    <td className="p-4 text-right">
                      <AdminSelect
                        className="w-36"
                        label="نقش"
                        hideLabel
                        value={user.role}
                        onValueChange={(role) =>
                          void patch(user.id, { role: role as Role })
                        }
                        options={(Object.keys(ROLE_LABELS) as Role[]).map(
                          (role) => ({
                            value: role,
                            label: ROLE_LABELS[role],
                          })
                        )}
                      />
                    </td>
                    <td className="p-4 text-right">
                      {user.role === "ADMIN" ? (
                        <span className="text-xs text-muted-foreground">
                          همه بخش‌ها
                        </span>
                      ) : user.role === "USER" ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : (
                        <div className="flex max-w-xs flex-wrap gap-x-3 gap-y-1">
                          {ADMIN_NAV.map((item) => {
                            const checked = (user.permissions ?? []).includes(
                              item.href
                            );
                            return (
                              <label
                                key={item.href}
                                className="flex items-center gap-1 text-xs"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    togglePermission(user, item.href)
                                  }
                                />
                                {item.label}
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          void patch(user.id, { isActive: !user.isActive })
                        }
                      >
                        <AdminBadge
                          tone={user.isActive ? "success" : "danger"}
                        >
                          {user.isActive ? "فعال" : "غیرفعال"}
                        </AdminBadge>
                      </button>
                    </td>
                    <td className="p-4 text-right text-xs text-muted-foreground">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("fa-IR")
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
