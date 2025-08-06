import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useSearchParams } from "react-router-dom";
import Modal from "./Modal";

const Layout: React.FC = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [showAdminModal, setShowAdminModal] = useState(false);

    useEffect(() => {
        if (searchParams.get("admin") === "true") {
            setShowAdminModal(true);
        }
    }, [searchParams]);

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm border-b">
                <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-xl font-semibold text-gray-900">
                            Claims Portal
                        </h1>
                        <div className="flex space-x-1">
                            <Link
                                to="/"
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                    location.pathname === "/"
                                        ? "bg-blue-100 text-blue-700"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                }`}
                            >
                                Claims List
                            </Link>
                            <Link
                                to="/create"
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                    location.pathname === "/create"
                                        ? "bg-blue-100 text-blue-700"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                }`}
                            >
                                Create Claim
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
                <Outlet />
            </main>

            <Modal
                isOpen={showAdminModal}
                onClose={() => setShowAdminModal(false)}
                title="Welcome Admin!"
            >
                <div className="text-center py-6">
                    <h4 className="text-xl font-semibold text-gray-900 mb-4">
                        Welcome to Claims Admin Portal
                    </h4>
                    <p className="text-gray-600">
                        You have administrative access to manage all insurance
                        claims. You can create new claims and manage existing ones
                        through the admin interface.
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default Layout;
