import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { User } from "@shared/schema";

interface NavigationProps {
  user: User;
}

export default function Navigation({ user }: NavigationProps) {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <nav className="bg-white shadow-md border-b-2 border-farm-green">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold text-farm-green">🥚 EggPro</span>
            </div>
            <div className="hidden md:block ml-10">
              <div className="flex space-x-8">
                <Link href="/">
                  <span 
                    className={`pb-4 px-1 transition-colors cursor-pointer ${
                      isActive('/') 
                        ? 'text-farm-green font-medium border-b-2 border-farm-green' 
                        : 'text-gray-500 hover:text-farm-green'
                    }`}
                    data-testid="link-dashboard"
                  >
                    Dashboard
                  </span>
                </Link>
                <Link href="/production">
                  <span 
                    className={`pb-4 px-1 transition-colors cursor-pointer ${
                      isActive('/production') 
                        ? 'text-farm-green font-medium border-b-2 border-farm-green' 
                        : 'text-gray-500 hover:text-farm-green'
                    }`}
                    data-testid="link-production"
                  >
                    Production
                  </span>
                </Link>
                <Link href="/sales">
                  <span 
                    className={`pb-4 px-1 transition-colors cursor-pointer ${
                      isActive('/sales') 
                        ? 'text-farm-green font-medium border-b-2 border-farm-green' 
                        : 'text-gray-500 hover:text-farm-green'
                    }`}
                    data-testid="link-sales"
                  >
                    Sales
                  </span>
                </Link>
                {user.role === 'owner' && (
                  <Link href="/customers">
                    <span 
                      className={`pb-4 px-1 transition-colors cursor-pointer ${
                        isActive('/customers') 
                          ? 'text-farm-green font-medium border-b-2 border-farm-green' 
                          : 'text-gray-500 hover:text-farm-green'
                      }`}
                      data-testid="link-customers"
                    >
                      Customers
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span 
              className="text-sm text-gray-600"
              data-testid="text-user-info"
            >
              {user.fullName || `${user.firstName} ${user.lastName}`} ({user.role === 'owner' ? 'Owner' : 'Supervisor'})
            </span>
            <Button 
              onClick={() => window.location.href = "/api/logout"}
              className="bg-farm-green text-white hover:bg-green-700 transition-colors"
              data-testid="button-logout"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
