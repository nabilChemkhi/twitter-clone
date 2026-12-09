import Link from "next/link";
import UserMenu from "@/components/UserMenu";
import Logo from "@/components/Logo";

const links = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export default function Sidebar() {
  return (
    <aside className="md:flex md:flex-col md:w-64 md:h-screen md:sticky md:top-0 border-b md:border-b-0 md:border-r border-gray-200 p-4">      <Link href="/" className="text-2xl font-bold text-sky-500 block mb-4">
         <Logo />
      </Link>

      <nav className="flex md:flex-col gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-3 px-3 py-2 rounded-full hover:bg-gray-100 text-lg"
          >
            <span>{link.icon}</span>
            <span className="hidden sm:inline">{link.label}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-4 md:mt-auto">
        <UserMenu />
      </div>
            <p className="hidden md:block mt-4 text-xs text-gray-400">
        Logo by{" "}
        <a
          href="https://www.flaticon.com/free-icon/conversation_16000527"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          customicondesign_1 – Flaticon
        </a>
      </p>
    </aside>
  );
}