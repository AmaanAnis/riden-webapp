import Link from "next/link";

const footerData = {
  brand: {
    name: "RidenBooks",
    tagline: "Every book, a new world.",
  },
  columns: [
    {
      title: "Shop",
      links: [
        { label: "New Releases", href: "/products?sort=newest" },
        { label: "Bestsellers", href: "/products?sort=popular" },
        { label: "On Sale", href: "/products?sort=price-low" },
      ],
    },
    {
      title: "Genres",
      links: [
        { label: "Fiction", href: "/products?category=fiction" },
        { label: "Non-Fiction", href: "/products?category=non-fiction" },
        { label: "Young Adult", href: "/products?category=young-adult" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Contact Us", href: "/contact" },
        { label: "Shipping Info", href: "/shipping" },
        { label: "Returns", href: "/returns" },
      ],
    },
    {
      title: "Connect",
      links: [
        {
          label: "Instagram",
          href: "https://www.instagram.com/ridenbooks/#",
          external: true,
        },
        {
          label: "Facebook",
          href: "https://www.facebook.com/profile.php?id=61587797187581",
          external: true,
        },
        {
          label: "WhatsApp",
          href: "https://wa.me/923713169155",
          external: true,
        },
      ],
    },
  ],
};

export default function Footer() {
  return (
    <footer className="relative bg-black border-t border-amber-900/20 overflow-hidden">
      {/* Top holographic line */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
      {/* Ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-red-950/10 via-transparent to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Logo row */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-white">
            Riden
            <span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">
              Books
            </span>
          </h2>
          <p className="text-zinc-600 text-sm mt-1">
            {footerData.brand.tagline}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {footerData.columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-bold text-amber-100/80 mb-4 text-sm tracking-widest uppercase">
                {col.title}
              </h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-600 hover:text-amber-400 transition text-sm"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-zinc-600 hover:text-amber-400 transition text-sm"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-amber-900/20 text-center text-zinc-700 text-sm">
          <p>
            &copy; {new Date().getFullYear()} ridenBooks. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
