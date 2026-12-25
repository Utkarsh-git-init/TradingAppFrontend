import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function OrderDetailsPage() {
    const { orderId } = useParams();
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        fetch(`${baseUrl}/orders/${orderId}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => {
                if (!r.ok) throw new Error("Failed to load order details.");
                return r.json();
            })
            .then(setOrder)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [orderId, baseUrl]);

    const handleCancelOrder = async () => {
        const token = localStorage.getItem("token");
        setCancelling(true);
        setCancelError("");

        try {
            const res = await fetch(`${baseUrl}/order/${orderId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || "Failed to cancel order.");
            }

            setOrder((prev) => ({
                ...prev,
                orderStatus: "CANCELLED",
            }));
        } catch (err) {
            setCancelError(err.message);
        } finally {
            setCancelling(false);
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

    const formatDateTime = (iso) =>
        iso
            ? new Intl.DateTimeFormat("en-IN", {
                dateStyle: "medium",
                timeStyle: "medium",
            }).format(new Date(iso))
            : "—";

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center text-zinc-500 dark:text-zinc-400">
                Loading order details...
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
                <p>{error || "Order not found."}</p>
                <Link
                    to="/orders"
                    className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                    Back to Orders
                </Link>
            </div>
        );
    }

    const totalValue =
        order.executedPrice != null
            ? order.executedPrice * order.quantity
            : order.limitPrice != null
                ? order.limitPrice * order.quantity
                : null;

    return (
        <main className="mx-auto w-full max-w-2xl px-4 py-6">
            <Link
                to="/orders"
                className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
                ← Back to Orders
            </Link>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800/40">
                <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-700/60">
                    <div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Order #{order.id}
                        </p>
                        <h1 className="mt-1 text-xl font-bold text-zinc-900 dark:text-white">
                            {order.companyName} ({order.symbol})
                        </h1>
                    </div>

                    <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                            order.orderSide === "BUY"
                                ? "bg-[#00C853]/15 text-[#00C853]"
                                : "bg-[#FF1744]/15 text-[#FF1744]"
                        }`}
                    >
                        {order.orderSide}
                    </span>
                </div>

                <div className="mt-5 space-y-3.5 text-sm">
                    <DetailRow label="Status" value={order.orderStatus} />
                    <DetailRow label="Order Type" value={order.orderType} />
                    <DetailRow label="Quantity" value={order.quantity} mono />
                    <DetailRow
                        label="Limit Price"
                        value={formatCurrency(order.limitPrice)}
                        mono
                    />
                    <DetailRow
                        label="Executed Price"
                        value={formatCurrency(order.executedPrice)}
                        mono
                    />
                    <DetailRow
                        label="Total Value"
                        value={formatCurrency(totalValue)}
                        mono
                    />
                    <DetailRow
                        label="Created At"
                        value={formatDateTime(order.createdAt)}
                    />
                    <DetailRow
                        label="Executed At"
                        value={formatDateTime(order.executedAt)}
                    />
                </div>

                {order.orderStatus === "PENDING" && (
                    <div className="mt-6 border-t border-zinc-200 pt-4 dark:border-zinc-700/60">
                        {cancelError && (
                            <p className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400">
                                {cancelError}
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={handleCancelOrder}
                            disabled={cancelling}
                            className="w-full rounded-xl bg-red-500/10 py-2.5 text-sm font-semibold text-[#FF1744] transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {cancelling ? "Cancelling Order..." : "Cancel Order"}
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}

function DetailRow({ label, value, mono = false }) {
    return (
        <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
            <span
                className={`font-medium text-zinc-900 dark:text-white ${
                    mono ? "font-mono tabular-nums" : ""
                }`}
            >
                {value}
            </span>
        </div>
    );
}

export default OrderDetailsPage;