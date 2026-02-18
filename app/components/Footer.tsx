export default function Footer() {

    return (
        <footer className="bg-slate-800 border-t border-slate-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
                    <div>
                        <h4 className="font-semibold text-white mb-4">Shop</h4>
                        <ul className="space-y-2 text-slate-400">
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    New Releases
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Bestsellers
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    On Sale
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-4">
                            Genres
                        </h4>
                        <ul className="space-y-2 text-slate-400">
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Fiction
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Non-Fiction
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Young Adult
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-4">
                            Support
                        </h4>
                        <ul className="space-y-2 text-slate-400">
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Contact Us
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Shipping Info
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Returns
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-4">
                            Connect
                        </h4>
                        <ul className="space-y-2 text-slate-400">
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Instagram
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Facebook
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-sky-400 transition"
                                >
                                    Twitter
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="pt-8 border-t border-slate-700 text-center text-slate-400">
                    <p>
                        &copy; {new Date().getFullYear()} axisbooks. All rights
                        reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
