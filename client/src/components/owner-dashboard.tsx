import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import ProductionChart from "@/components/charts/production-chart";
import SalesChart from "@/components/charts/sales-chart";

export default function OwnerDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: recentLogs, isLoading: logsLoading } = useQuery({
    queryKey: ["/api/daily-logs"],
  });

  const { data: recentSales, isLoading: salesLoading } = useQuery({
    queryKey: ["/api/sales"],
  });

  if (statsLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-md p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Production Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-farm-green">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Production</p>
              <p className="text-3xl font-bold text-farm-green" data-testid="text-production-count">
                {(stats as any)?.todayProduction || 0}
              </p>
              <p className="text-xs text-gray-500">eggs collected</p>
            </div>
            <div className="bg-farm-green bg-opacity-10 p-3 rounded-full">
              <svg className="w-8 h-8 text-farm-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
              </svg>
            </div>
          </div>
        </div>

        {/* Today's Sales Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-farm-amber">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Sales</p>
              <p className="text-3xl font-bold text-farm-amber" data-testid="text-sales-amount">
                ${(stats as any)?.todaySales?.toFixed(2) || '0.00'}
              </p>
              <p className="text-xs text-gray-500">total revenue</p>
            </div>
            <div className="bg-farm-amber bg-opacity-10 p-3 rounded-full">
              <svg className="w-8 h-8 text-farm-amber" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
              </svg>
            </div>
          </div>
        </div>

        {/* Cost Per Egg Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-farm-blue">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Cost Per Egg</p>
              <p className="text-3xl font-bold text-farm-blue" data-testid="text-cost-per-egg">
                ${(stats as any)?.costPerEgg?.toFixed(2) || '0.00'}
              </p>
              <p className="text-xs text-gray-500">including feed & labor</p>
            </div>
            <div className="bg-farm-blue bg-opacity-10 p-3 rounded-full">
              <svg className="w-8 h-8 text-farm-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
              </svg>
            </div>
          </div>
        </div>

        {/* Active Houses Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Houses</p>
              <p className="text-3xl font-bold text-green-500" data-testid="text-active-houses">
                {(stats as any)?.activeHouses || 0}
              </p>
              <p className="text-xs text-gray-500">out of {(stats as any)?.totalHouses || 0} total</p>
            </div>
            <div className="bg-green-500 bg-opacity-10 p-3 rounded-full">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ProductionChart />
        <SalesChart />
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Production Logs */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Production Logs</h3>
          <div className="space-y-3">
            {logsLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg animate-pulse">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                  <div className="h-6 w-12 bg-gray-200 rounded"></div>
                </div>
              ))
            ) : recentLogs && (recentLogs as any)?.length > 0 ? (
              (recentLogs as any).slice(0, 3).map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">House {log.houseId} - Total: {log.eggsTotal} eggs</p>
                    <p className="text-sm text-gray-600">{new Date(log.logDate).toLocaleDateString()}</p>
                  </div>
                  <span className="text-farm-green font-semibold">{log.eggsTotal}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent production logs</p>
            )}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Sales</h3>
          <div className="space-y-3">
            {salesLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg animate-pulse">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                  <div className="h-6 w-16 bg-gray-200 rounded"></div>
                </div>
              ))
            ) : recentSales && (recentSales as any)?.length > 0 ? (
              (recentSales as any).slice(0, 3).map((sale: any) => (
                <div key={sale.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">Customer {sale.customerId}</p>
                    <p className="text-sm text-gray-600">${parseFloat(sale.totalAmount).toFixed(2)}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    sale.paymentStatus === 'paid' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {sale.paymentStatus}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent sales</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
