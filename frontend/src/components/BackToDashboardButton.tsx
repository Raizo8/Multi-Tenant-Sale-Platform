import Link from "next/link";

interface BackToDashboardButtonProps {
  href?: string;
  className?: string;
}

const defaultClassName =
  "bg-white text-blue-800 px-4 py-2 rounded-lg hover:bg-blue-50 text-sm font-semibold shrink-0";

export function BackToDashboardButton({
  href = "/admin",
  className = defaultClassName,
}: BackToDashboardButtonProps) {
  return (
    <Link href={href} className={className}>
      Back to dashboard
    </Link>
  );
}
