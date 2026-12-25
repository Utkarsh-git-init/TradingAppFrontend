import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const STATUS_TABS = ["ALL", "PENDING", "FILLED", "CANCELLED"];

function OrdersPage() {
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    const [status, setStatus] = useState("ALL");
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);

    const fetchOrders = (selectedStatus) => {
        const token = localStorage.getItem("token");
        const query = selectedStatus !== "ALL" ? `?status=${selectedStatus}` : "";

        setLoading(true);
        fetch(`${baseUrl}/orders${query}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => (r.ok ? r.json() : []))
            .then(setOrders)
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchOrders(status);
    }, [status]);

    const handleCancel = async (orderId) => {
        const token = localStorage.getItem("token");
        setCancellingId(orderId);

        try {
            const res = await fetch(`${baseUrl}/order/${orderId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) fetchOrders(status);
        } catch (err) {
            console.error(err);
        } finally {
            setCancellingId(null);
        }
    };

    const formatCurrency = (value) =>
        value != null
            ? new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 2,
            }).format(value)
            : "—";

    const formatDate = (iso) =>
        iso
            ? new Intl.DateTimeFormat("en-IN", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
            }).format(new Date(iso))
            : "—";

    return (
        <main className="mx-auto w-full px-3 py-5 sm:px-5 sm:py-6 md:px-8 lg:max-w-7xl lg:px-10 xl:max-w-[1280px]">
            {/* Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
                        Order History
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        View past trades and manage pending limit orders
                    </p>
                </div>

                <Link
                    to="/dashboard"
                    className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                    Back to Portfolio
                </Link>
            </div>

            {/* Status Filter Tabs */}
            <div className="mb-5 flex flex-wrap gap-2">
                {STATUS_TABS.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setStatus(tab)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                            status === tab
                                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Orders Table */}
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800/40">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-700/60 dark:text-zinc-400">
                        <tr>
                            <th className="px-5 py-3 font-medium">Company</th>
                            <th className="px-5 py-3 font-medium">Side</th>
                            <th className="px-5 py-3 font-medium">Type</th>
                            <th className="px-5 py-3 text-right font-medium">Qty</th>
                            <th className="px-5 py-3 text-right font-medium">Price</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            <th className="px-5 py-3 font-medium">Placed At</th>
                            <th className="px-5 py-3 text-right font-medium">Action</th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700/40">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan="8"
                                    className="px-5 py-10 text-center text-zinc-500 dark:text-zinc-400"
                                >
                                    Loading orders...
                                </td>
                            </tr>
                        ) : orders.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="8"
                                    className="px-5 py-10 text-center text-zinc-500 dark:text-zinc-400"
                                >
                                    No orders found.
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => {
                                const isBuy = order.orderSide === "BUY";
                                const displayPrice =
                                    order.executedPrice ?? order.limitPrice;

                                return (
                                    <tr
                                        key={order.id}
                                        className="transition hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                                    >
                                        <td className="px-5 py-3.5">
                                            <Link
                                                to={`/company/${order.companyId}`}
                                                className="group block"
                                            >
                                                    <span className="font-semibold text-zinc-900 group-hover:underline dark:text-white">
                                                        {order.companyName}
                                                    </span>
                                                <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                                        {order.symbol}
                                                    </span>
                                            </Link>
                                        </td>

                                        <td
                                            className={`px-5 py-3.5 text-xs font-semibold ${
                                                isBuy
                                                    ? "text-[#00C853]"
                                                    : "text-[#FF1744]"
                                            }`}
                                        >
                                            {order.orderSide}
                                        </td>

                                        <td className="px-5 py-3.5 text-xs text-zinc-600 dark:text-zinc-300">
                                            {order.orderType}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-mono tabular-nums text-zinc-900 dark:text-white">
                                            {order.quantity}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-mono tabular-nums text-zinc-900 dark:text-white">
                                            {formatCurrency(displayPrice)}
                                        </td>

                                        <td className="px-5 py-3.5">
                                            <StatusBadge status={order.orderStatus} />
                                        </td>

                                        <td className="px-5 py-3.5 text-xs text-zinc-500 dark:text-zinc-400">
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/orders/${order.id}`}
                                                    className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                                                >
                                                    Details
                                                </Link>

                                                {order.orderStatus === "PENDING" && (
                                                    <button
                                                        onClick={() => handleCancel(order.id)}
                                                        disabled={cancellingId === order.id}
                                                        className="rounded-lg bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-500/20 disabled:opacity-50 dark:text-red-400"
                                                    >
                                                        {cancellingId === order.id
                                                            ? "..."
                                                            : "Cancel"}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
}

function StatusBadge({ status }) {
    const styles = {
        FILLED: "bg-[#00C853]/15 text-[#00C853]",
        PENDING: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
        CANCELLED: "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300",
    };

    return (
        <span
            className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                styles[status] || styles.CANCELLED
            }`}
        >
            {status}
        </span>
    );
}

export default OrdersPage;