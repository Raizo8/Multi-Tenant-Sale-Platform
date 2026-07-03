import Link from "next/link";

interface DashboardCardProps {
  href: string;
  title: string;
  description?: string;
}

export function DashboardCard({
  href,
  title,
  description,
}: DashboardCardProps) {
  return (
    <Link
      href={href}
      className="block bg-blue-900/60 border border-blue-500/40 p-6 rounded-xl shadow-lg hover:bg-blue-800/70 hover:border-blue-400/60 transition-colors"
    >
      <h2 className="text-xl font-semibold text-white mb-2">{title}</h2>
      {description && (
        <p className="text-blue-100/90 text-sm">{description}</p>
      )}
    </Link>
  );
}
