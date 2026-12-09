const COLORS = [
  "bg-sky-500",
  "bg-pink-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-indigo-500",
  "bg-teal-500",
];

function colorFor(name: string): string {
  let hash = 0;
  for (const char of name) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return COLORS[hash % COLORS.length];
}

const SIZES = {
  sm: "w-10 h-10 text-base",
  lg: "w-24 h-24 text-4xl",
};

interface AvatarProps {
  name: string;
  size?: "sm" | "lg";
  className?: string;
}

export default function Avatar({ name, size = "sm", className = "" }: AvatarProps) {
  return (
    <div
      className={`${SIZES[size]} ${colorFor(name)} ${className} shrink-0 rounded-full text-white flex items-center justify-center font-bold`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}