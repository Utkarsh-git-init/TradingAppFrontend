import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle.jsx";
import { useAuth } from "../../context/auth/UseAuth.jsx";
import { IoLogInOutline, IoLogOutOutline } from "react-icons/io5";
import { MdAccountCircle } from "react-icons/md";

function Header() {
    const { user, logout } = useAuth(); // adjust if your auth context clears token differently
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        setMenuOpen(false);
        if (logout) {
            logout();
        } else {
            localStorage.removeItem("token");
        }
        navigate("/login");
    };

    return (
        <header className="border-b border-zinc-200/80 dark:border-zinc-800/80">
            <div className="mx-auto flex w-full items-center justify-between px-3 py-3 sm:px-5 md:px-8 lg:max-w-7xl lg:px-10 xl:max-w-[1280px]">
                {/*        <Link to="/" className="group inline-flex items-center gap-2.5 outline-none">*/}
                {/*            /!* Icon Badge *!/*/}
                {/*            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 font-black text-white shadow-md shadow-blue-500/20 transition-transform duration-200 group-hover:scale-105">*/}
                {/*                <svg className="h-5 w-5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">*/}
                {/*                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18" />*/}
                {/*                    <path strokeLinecap="round" strokeLinejoin="round" d="m19 9-5 5-4-4-3 3" />*/}
                {/*                </svg>*/}
                {/*            </div>*/}

                {/*            /!* Brand Text *!/*/}
                {/*            <span className="text-xl font-extrabold tracking-tight text-zinc-900 transition-colors dark:text-zinc-50">*/}
                {/*    TRADE<span className="text-blue-600 dark:text-blue-500">CURSE</span>*/}
                {/*</span>*/}
                {/*        </Link>*/}

                <Link to="/" className="inline-block outline-none">
    <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-400 bg-clip-text text-2xl font-black tracking-tight text-transparent transition-opacity hover:opacity-90">
        TRADECURSE
    </span>
                </Link>

                {/* Right Controls */}
                <div className="flex items-center gap-3">
                    <ThemeToggle />

                    {user ? (
                        <div className="relative" ref={menuRef}>
                            <button
                                type="button"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                className="flex items-center rounded-full text-zinc-700 transition hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                                aria-label="Account menu"
                            >
                                <MdAccountCircle size={34} />
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1.5 shadow-lg dark:border-zinc-700/80 dark:bg-zinc-900">
                                    <Link
                                        to="/dashboard"
                                        onClick={() => setMenuOpen(false)}
                                        className="block px-4 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                    >
                                        Portfolio
                                    </Link>

                                    <Link
                                        to="/orders"
                                        onClick={() => setMenuOpen(false)}
                                        className="block px-4 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                    >
                                        Order History
                                    </Link>

                                    <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-[#FF1744] transition hover:bg-red-500/10"
                                    >
                                        <IoLogOutOutline size={18} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                            <IoLogInOutline size={18} />
                            <span>Login</span>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;