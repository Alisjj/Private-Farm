import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-farm-gray">
      {/* Header */}
      <header className="bg-white shadow-md border-b-2 border-farm-green">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-farm-green">🥚 EggPro</span>
            </div>
            <div className="flex items-center">
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="bg-farm-green text-white hover:bg-green-700"
                data-testid="button-login"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            Egg Production Management System
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Streamline your egg production operations with comprehensive tracking, 
            sales management, and cost analysis tools designed for small-scale farms.
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            className="bg-farm-green text-white hover:bg-green-700"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          <Card className="border-l-4 border-farm-green">
            <CardHeader>
              <CardTitle className="text-farm-green flex items-center">
                <span className="text-2xl mr-2">📊</span>
                Production Tracking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Log daily egg collection by house/coop with quality grades (A, B, C). 
                Track feed consumption and mortality rates.
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-farm-amber">
            <CardHeader>
              <CardTitle className="text-farm-amber flex items-center">
                <span className="text-2xl mr-2">💰</span>
                Sales Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Record sales transactions, manage customer database, 
                track payment methods and status for complete sales oversight.
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-farm-blue">
            <CardHeader>
              <CardTitle className="text-farm-blue flex items-center">
                <span className="text-2xl mr-2">📈</span>
                Cost Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Real-time cost-per-egg calculations based on feed costs, 
                labor, and operational expenses with pricing recommendations.
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-green-500">
            <CardHeader>
              <CardTitle className="text-green-500 flex items-center">
                <span className="text-2xl mr-2">👥</span>
                Role-Based Access
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Supervisor and Owner roles with appropriate permissions. 
                Mobile-friendly interface for field data entry.
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-purple-500">
            <CardHeader>
              <CardTitle className="text-purple-500 flex items-center">
                <span className="text-2xl mr-2">📱</span>
                Mobile Ready
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Responsive design optimized for mobile devices. 
                Perfect for supervisors doing field work.
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-red-500">
            <CardHeader>
              <CardTitle className="text-red-500 flex items-center">
                <span className="text-2xl mr-2">📋</span>
                Comprehensive Reports
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Detailed production trends, sales analytics, 
                and financial reports to make informed decisions.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
