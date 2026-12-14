"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Search, Trash2, CheckSquare, AlertTriangle } from "lucide-react";

const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

type OrderItem = {
  id: string;
  name: string | null;
  size: string | null;
  color: string | null;
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  customerName: string;
  phone: string;
  address: string | null;
  total: number;
  status: string;
  items: OrderItem[];
  createdAt: string;
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [restoreStockOnDelete, setRestoreStockOnDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setError("Could not load orders."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (!q) return true;
      const code = o.id.slice(-8).toLowerCase();
      return (
        code.includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: orders.length };
    STATUSES.forEach((s) => (map[s] = 0));
    orders.forEach((o) => {
      map[o.status] = (map[o.status] ?? 0) + 1;
    });
    return map;
  }, [orders]);

  const changeStatus = async (id: string, status: string) => {
    const previous = orders;
    setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setOrders(previous);
      alert(data.error || "Failed to update status");
    }
  };

  const deleteOrders = async (ids: string[]) => {
    if (ids.length === 0) return;
    const msg =
      ids.length === 1
        ? "Delete this order permanently? This action cannot be undone."
        : `Delete ${ids.length} selected orders permanently? This action cannot be undone.`;
    if (!confirm(msg)) return;

    setDeleting(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, restoreStock: restoreStockOnDelete }),
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => !ids.includes(o.id)));
        setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Failed to delete orders");
      }
    } finally {
      setDeleting(false);
    }
  };

  const selectByStatus = (status: string) => {
    const matching = orders.filter((o) => o.status === status).map((o) => o.id);
    setSelectedIds(matching);
    setStatusFilter(status);
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif">Orders Management</h1>
          <p className="text-xs text-gray-500 mt-1">
            Review statuses, inspect customer items, and choose which past orders to keep or delete.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {counts.CANCELLED > 0 && (
            <button
              type="button"
              onClick={() => selectByStatus("CANCELLED")}
              className="text-xs border border-red-200 text-red-700 bg-red-50 px-3 py-2 rounded-lg hover:bg-red-100"
            >
              Select Cancelled ({counts.CANCELLED})
            </button>
          )}
          {counts.DELIVERED > 0 && (
            <button
              type="button"
              onClick={() => selectByStatus("DELIVERED")}
              className="text-xs border border-gray-200 text-gray-700 bg-white px-3 py-2 rounded-lg hover:bg-gray-50"
            >
              Select Delivered ({counts.DELIVERED})
            </button>
          )}
          {selectedIds.length > 0 && (
            <button
              type="button"
              disabled={deleting}
              onClick={() => deleteOrders(selectedIds)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" /> Delete Selected ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Status filter pills + Search + Restore stock option */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-2">
          {["ALL", ...STATUSES].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                statusFilter === st ? "bg-black text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st} ({counts[st] ?? 0})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order code, customer name, or phone..."
              className="w-full border border-gray-200 pl-9 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={restoreStockOnDelete}
              onChange={(e) => setRestoreStockOnDelete(e.target.checked)}
              className="accent-black"
            />
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Restore stock if deleting active (Pending/Confirmed/Shipped) orders
          </label>
        </div>
      </div>

      {loading ? (
        <p className="text-center py-8 text-gray-500">Loading orders...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-gray-100 text-center text-gray-500">
          No orders match this view.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="p-4 w-10">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIds(
                        selectedIds.length === filtered.length ? [] : filtered.map((o) => o.id)
                      )
                    }
                    title="Select / Deselect all visible"
                    className="text-gray-500 hover:text-black"
                  >
                    <CheckSquare className="w-4 h-4" />
                  </button>
                </th>
                <th className="p-4">Code</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filtered.map((order) => (
                <Fragment key={order.id}>
                  <tr className="border-b hover:bg-gray-50/80">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(order.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, order.id]
                              : prev.filter((id) => id !== order.id)
                          )
                        }
                      />
                    </td>
                    <td className="p-4 font-mono text-xs font-semibold">{order.id.slice(-8).toUpperCase()}</td>
                    <td className="p-4">
                      <div className="font-medium">{order.customerName}</div>
                      <a href={`tel:${order.phone}`} className="text-xs text-gray-500 hover:underline">
                        {order.phone}
                      </a>
                    </td>
                    <td className="p-4 font-bold whitespace-nowrap">{order.total} EGP</td>
                    <td className="p-4">
                      <select
                        value={order.status}
                        onChange={(e) => changeStatus(order.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer ${
                          COLORS[order.status] ?? ""
                        }`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4 text-gray-500 text-xs whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap space-x-3">
                      <button
                        onClick={() => setOpenId(openId === order.id ? null : order.id)}
                        className="text-blue-600 hover:underline text-xs font-medium"
                      >
                        {openId === order.id ? "Hide" : "Details"}
                      </button>
                      <button
                        onClick={() => deleteOrders([order.id])}
                        disabled={deleting}
                        className="text-red-500 hover:text-red-700 text-xs font-medium inline-flex items-center gap-1"
                        title="Delete order"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                  {openId === order.id && (
                    <tr className="border-b bg-gray-50">
                      <td colSpan={7} className="p-4 text-sm">
                        <p className="mb-2">
                          <b>Address:</b> {order.address || "—"}
                        </p>
                        <ul className="space-y-1 text-gray-700">
                          {order.items.map((it) => (
                            <li key={it.id}>
                              {it.name ?? "Product"} {it.color && it.size ? `(${it.color}, ${it.size})` : ""} ×{" "}
                              {it.quantity} — {it.price * it.quantity} EGP
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
