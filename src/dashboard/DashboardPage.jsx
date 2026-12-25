import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function DashboardPage() {
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    const [summary, setSummary] = useState(null);
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        Promise.all([
            fetch(`${baseUrl}/portfolio/summary`, { headers }).then((r) => {
                if (!r.ok) throw new Error("Failed to load summary");
                return r.json();
            }),
            fetch(`${baseUrl}/portfolio/positions`, { headers }).then((r) => {
                if (!r.ok) throw new Error("Failed to load positions");
                return r.json();
            }),
        ])
            .then(([summaryData, positionsData]) => {
                setSummary(summaryData);
                setPositions(positionsData);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [baseUrl]);

    const formatCurrency = (value) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(value ?? 0);

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center text-zinc-500 dark:text-zinc-400">
                Loading portfolio...
            </div>
        );
    }

    const totalPnL = summary?.unrealizedProfitLoss ?? 0;
    const totalPnLPercent =
        summary?.investedValue > 0
            ? (totalPnL / summary.investedValue) * 100
            : 0;

    return (
        <main className="mx-auto w-full px-3 py-5 sm:px-5 sm:py-6 md:px-8 lg:max-w-7xl lg:px-10 xl:max-w-[1280px]">
            {/* Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
                        Portfolio
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        Overview of your holdings and available funds
                    </p>
                </div>

                <Link
                    to="/orders"
                    className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                    Order History
                </Link>
            </div>

            {/* Summary Cards */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <SummaryCard
                    label="Total Portfolio Value"
                    value={formatCurrency(summary?.totalPortfolioValue)}
                />
                <SummaryCard
                    label="Holdings Value"
                    value={formatCurrency(summary?.holdingsValue)}
                    subtext={`Invested: ${formatCurrency(summary?.investedValue)}`}
                />
                <SummaryCard
                    label="Unrealized P&L"
                    value={`${totalPnL >= 0 ? "+" : ""}${formatCurrency(totalPnL)}`}
                    subtext={`${totalPnL >= 0 ? "+" : ""}${totalPnLPercent.toFixed(2)}%`}
                    valueClass={
                        totalPnL >= 0 ? "text-[#00C853]" : "text-[#FF1744]"
                    }
                />
                <SummaryCard
                    label="Available Cash"
                    value={formatCurrency(summary?.availableBalance)}
                    subtext={
                        summary?.reservedBalance > 0
                            ? `Reserved: ${formatCurrency(summary.reservedBalance)}`
                            : `Total Cash: ${formatCurrency(summary?.cashBalance)}`
                    }
                />
            </div>

            {/* Positions Table */}
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800/40">
                <div className="border-b border-zinc-200 px-5 py-4 dark:border-zinc-700/60">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
                        Holdings ({positions.length})
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-700/60 dark:text-zinc-400">
                        <tr>
                            <th className="px-5 py-3 font-medium">Company</th>
                            <th className="px-5 py-3 text-right font-medium">Qty</th>
                            <th className="px-5 py-3 text-right font-medium">Avg Buy</th>
                            <th className="px-5 py-3 text-right font-medium">Current</th>
                            <th className="px-5 py-3 text-right font-medium">Invested</th>
                            <th className="px-5 py-3 text-right font-medium">Current Value</th>
                            <th className="px-5 py-3 text-right font-medium">P&L</th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700/40">
                        {positions.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="7"
                                    className="px-5 py-10 text-center text-zinc-500 dark:text-zinc-400"
                                >
                                    You don&apos;t own any shares yet.
                                </td>
                            </tr>
                        ) : (
                            positions.map((pos) => {
                                const isPositive = pos.unrealizedProfitLoss >= 0;

                                return (
                                    <tr
                                        key={pos.companyId}
                                        className="transition hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                                    >
                                        <td className="px-5 py-3.5">
                                            <Link
                                                to={`/company/${pos.companyId}`}
                                                className="group block"
                                            >
                                                    <span className="font-semibold text-zinc-900 group-hover:underline dark:text-white">
                                                        {pos.companyName}
                                                    </span>
                                                <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                                        {pos.symbol}
                                                    </span>
                                            </Link>
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-mono text-zinc-900 dark:text-white">
                                            {pos.quantity}
                                            {pos.reservedQuantity > 0 && (
                                                <span className="block text-[11px] text-zinc-400">
                                                        {pos.availableQuantity} avail
                                                    </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-mono text-zinc-600 dark:text-zinc-300">
                                            {formatCurrency(pos.avgBuyPrice)}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-mono text-zinc-900 dark:text-white">
                                            {formatCurrency(pos.currentPrice)}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-mono text-zinc-600 dark:text-zinc-300">
                                            {formatCurrency(pos.investedValue)}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-mono font-medium text-zinc-900 dark:text-white">
                                            {formatCurrency(pos.currentValue)}
                                        </td>

                                        <td
                                            className={`px-5 py-3.5 text-right font-mono font-semibold ${
                                                isPositive
                                                    ? "text-[#00C853]"
                                                    : "text-[#FF1744]"
                                            }`}
                                        >
                                                <span>
                                                    {isPositive ? "+" : ""}
                                                    {formatCurrency(pos.unrealizedProfitLoss)}
                                                </span>
                                            <span className="block text-[11px] font-medium">
                                                    {isPositive ? "+" : ""}
                                                {pos.unrealizedProfitLossPercentage.toFixed(2)}%
                                                </span>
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

function SummaryCard({ label, value, subtext, valueClass = "text-zinc-900 dark:text-white" }) {
    return (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700/60 dark:bg-zinc-800/40">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
            <p className={`mt-2 font-mono text-lg font-bold sm:text-xl ${valueClass}`}>
                {value}
            </p>
            {subtext && (
                <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {subtext}
                </p>
            )}
        </div>
    );
}

export default DashboardPage;