import { Link } from "react-router-dom";
import { useAuth } from "../context/auth/UseAuth.jsx";
import { useEffect, useState } from "react";

function OrderForm({ companyId, symbol, currentPrice, currency }) {
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    const { user } = useAuth();

    const [orderSide, setOrderSide] = useState("BUY");
    const [orderType, setOrderType] = useState("MARKET");
    const [quantity, setQuantity] = useState(1);
    const [limitPrice, setLimitPrice] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [availableBalance, setAvailableBalance] = useState(null);
    const [availableQty, setAvailableQty] = useState(0);
    const [reservedQty, setReservedQty] = useState(0);

    const isBuy = orderSide === "BUY";
    const parsedQty = Math.max(0, Number(quantity) || 0);
    const executionPrice =
        orderType === "LIMIT" && Number(limitPrice) > 0
            ? Number(limitPrice)
            : Number(currentPrice) || 0;
    const estimatedTotal = parsedQty * executionPrice;

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!user || !token) return;

        const headers = { Authorization: `Bearer ${token}` };

        fetch(`${baseUrl}/portfolio/wallet`, { headers })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (data) setAvailableBalance(data.availableBalance);
            })
            .catch(console.error);

        fetch(`${baseUrl}/portfolio/positions`, { headers })
            .then((res) => (res.ok ? res.json() : []))
            .then((positions) => {
                const match = positions.find(
                    (p) => Number(p.companyId) === Number(companyId)
                );
                setAvailableQty(match ? match.availableQuantity : 0);
                setReservedQty(match ? match.reservedQuantity : 0);
            })
            .catch(console.error);
    }, [user, companyId, baseUrl, message]);

    const formatMoney = (value) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: currency || "INR",
            maximumFractionDigits: 2,
        }).format(value ?? 0);

    const adjustQuantity = (delta) => {
        setQuantity((prev) => Math.max(1, (Number(prev) || 0) + delta));
    };

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");
        setError("");

        const token = localStorage.getItem("token");

        if (!user || !token) {
            setError("Please login to place an order.");
            return;
        }

        if (Number(quantity) <= 0) {
            setError("Quantity must be greater than zero.");
            return;
        }

        if (orderType === "LIMIT" && (!limitPrice || Number(limitPrice) <= 0)) {
            setError("Enter a valid limit price.");
            return;
        }

        const orderDto = {
            companyId: Number(companyId),
            orderSide,
            orderType,
            quantity: Number(quantity),
            limitPrice: orderType === "LIMIT" ? Number(limitPrice) : null,
        };

        setLoading(true);

        try {
            const response = await fetch(`${baseUrl}/order`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(orderDto),
            });

            if (!response.ok) {
                const errorMessage = await response.text();
                throw new Error(errorMessage || "Failed to place order.");
            }

            setMessage("Order placed successfully!");
            setQuantity(1);
            setLimitPrice("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800/40">
            {/* Buy / Sell Tabs */}
            <div className="grid grid-cols-2 border-b border-zinc-200 dark:border-zinc-700/60">
                <button
                    type="button"
                    onClick={() => {
                        setOrderSide("BUY");
                        setMessage("");
                        setError("");
                    }}
                    className={`relative py-3.5 text-sm font-semibold transition ${
                        isBuy
                            ? "text-[#00C853]"
                            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    }`}
                >
                    Buy {symbol}
                    {isBuy && (
                        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#00C853]" />
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setOrderSide("SELL");
                        setMessage("");
                        setError("");
                    }}
                    className={`relative py-3.5 text-sm font-semibold transition ${
                        !isBuy
                            ? "text-[#FF1744]"
                            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    }`}
                >
                    Sell {symbol}
                    {!isBuy && (
                        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#FF1744]" />
                    )}
                </button>
            </div>

            <div className="p-5">
                {/* Market Price & Available Cash / Shares */}
                <div className="mb-5 divide-y divide-zinc-200/70 rounded-xl bg-zinc-50 dark:divide-zinc-700/50 dark:bg-zinc-900/60">
                    <div className="flex items-center justify-between px-3.5 py-2.5">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Market Price
        </span>
                        <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-white">
            {formatMoney(currentPrice)}
        </span>
                    </div>

                    {user && (
                        <div className="flex items-center justify-between px-3.5 py-2.5">
                            {isBuy ? (
                                <>
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Available Cash
                    </span>
                                    <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-white">
                        {availableBalance !== null
                            ? formatMoney(availableBalance)
                            : "-"}
                    </span>
                                </>
                            ) : (
                                <>
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Available Shares
                    </span>
                                    <span className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-white">
                        {availableQty}
                                        {reservedQty > 0 && (
                                            <span className="ml-1.5 text-xs font-normal text-zinc-400">
                                ({reservedQty} reserved)
                            </span>
                                        )}
                    </span>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {!user ? (
                    <div className="py-4 text-center">
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            Sign in to buy or sell {symbol} shares.
                        </p>
                        <Link
                            to="/login"
                            className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                        >
                            Login to Trade
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Order Type Toggle */}
                        <div>
                            <label className="mb-2 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                Order Type
                            </label>
                            <div className="grid grid-cols-2 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900/80">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOrderType("MARKET");
                                        setLimitPrice("");
                                    }}
                                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                                        orderType === "MARKET"
                                            ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                                            : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                                    }`}
                                >
                                    Market
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOrderType("LIMIT");
                                        setLimitPrice(
                                            Number(currentPrice || 0).toFixed(2)
                                        );
                                    }}
                                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                                        orderType === "LIMIT"
                                            ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                                            : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                                    }`}
                                >
                                    Limit
                                </button>
                            </div>
                        </div>

                        {/* Shares */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Shares
                            </label>

                            <div className="flex items-center overflow-hidden rounded-lg border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                                <button
                                    type="button"
                                    onClick={() => adjustQuantity(-1)}
                                    className="px-4 py-2.5 text-lg font-medium text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    −
                                </button>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    required
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    className="w-full bg-transparent py-2.5 text-center font-mono text-sm font-semibold text-zinc-900 outline-none [appearance:textfield] dark:text-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                />

                                <button
                                    type="button"
                                    onClick={() => adjustQuantity(1)}
                                    className="px-4 py-2.5 text-lg font-medium text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Limit Price */}
                        {orderType === "LIMIT" && (
                            <div>
                                <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Limit Price ({currency || "INR"})
                                </label>

                                <div className="flex items-center overflow-hidden rounded-lg border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setLimitPrice((prev) =>
                                                Math.max(
                                                    0.01,
                                                    (Number(prev) || 0) - 0.05
                                                ).toFixed(2)
                                            )
                                        }
                                        className="px-4 py-2.5 text-lg font-medium text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        −
                                    </button>

                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        required
                                        value={limitPrice}
                                        onChange={(e) =>
                                            setLimitPrice(e.target.value)
                                        }
                                        placeholder="0.00"
                                        className="w-full bg-transparent py-2.5 text-center font-mono text-sm font-semibold text-zinc-900 outline-none [appearance:textfield] dark:text-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setLimitPrice((prev) =>
                                                (
                                                    (Number(prev) || 0) + 0.05
                                                ).toFixed(2)
                                            )
                                        }
                                        className="px-4 py-2.5 text-lg font-medium text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Estimated Summary */}
                        <div className="space-y-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
                            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                                <span>
                                    {orderType === "LIMIT"
                                        ? "Limit Price"
                                        : "Price per Share"}
                                </span>
                                <span className="font-mono">
                                    {formatMoney(executionPrice)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm font-semibold text-zinc-900 dark:text-white">
                                <span>Estimated Total</span>
                                <span className="font-mono">
                                    {formatMoney(estimatedTotal)}
                                </span>
                            </div>
                        </div>

                        {/* Feedback */}
                        {error && (
                            <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        )}

                        {message && (
                            <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                {message}
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full rounded-xl py-3 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                isBuy
                                    ? "bg-[#00C853] hover:bg-[#00B248]"
                                    : "bg-[#FF1744] hover:bg-[#E0143C]"
                            }`}
                        >
                            {loading
                                ? "Placing Order..."
                                : `${isBuy ? "Buy" : "Sell"} ${parsedQty} ${
                                    parsedQty === 1 ? "Share" : "Shares"
                                }`}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default OrderForm;