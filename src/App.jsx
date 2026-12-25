import './App.css'
import Homepage from "./homepage/Homepage.jsx";
import {Route, Routes} from "react-router-dom";
import MainLayout from "./layout/MainLayout.jsx";
import CompanyPage from "./companyPage/CompanyPage.jsx";
import LoginPage from "./auth/LoginPage.jsx";
import RegisterPage from "./auth/RegisterPage.jsx";
import OrderDetailsPage from "./orders/OrderDetailsPage.jsx";
import OrdersPage from "./orders/OrderPage.jsx";
import DashboardPage from "./dashboard/DashboardPage.jsx";

function App() {

    return (
        <div className="bg-zinc-100 dark:bg-zinc-950 dark:text-white min-h-screen flex flex-col ">
            <Routes>
                <Route element={<MainLayout/>}>
                    <Route path="/" element={<Homepage/>}/>
                    <Route path="/company/:companyId" element={<CompanyPage/>}/>
                    <Route path="/dashboard" element={<DashboardPage/>}/>
                    <Route path="/login" element={<LoginPage/>}/>
                    <Route path="/register" element={<RegisterPage/>}/>
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
                </Route>

            </Routes>
        </div>
    )
}

export default App
