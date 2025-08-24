import { useAuth } from "@/hooks/useAuth";
import OwnerDashboard from "@/components/owner-dashboard";
import SupervisorLogging from "@/components/supervisor-logging";

export default function Home() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-farm-gray">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-farm-green"></div>
          <p className="mt-4 text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {user?.role === 'owner' ? <OwnerDashboard /> : <SupervisorLogging />}
    </div>
  );
}
