import { DashboardCard } from "../../components/DashboardCard";

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <div className="flex flex-col gap-4">
          <DashboardCard
            href="/admin/businesses"
            title="View Registered Businesses"
          />
          <DashboardCard
            href="/admin/register-user"
            title="Register New User"
          />
          <DashboardCard
            href="/admin/contact-request"
            title="View Request Information"
          />
        </div>
      </div>
    </div>
  );
}
