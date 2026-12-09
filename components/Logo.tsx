import Image from "next/image";

interface LogoProps {
  size?: number;
  showName?: boolean;
}

export default function Logo({ size = 32, showName = true }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <Image src="/logo.png" alt="" width={size} height={size} priority />
      {showName && (
        <span className="text-2xl font-extrabold text-sky-500 hidden sm:inline">Twitter Clone</span>
      )}
    </span>
  );
}