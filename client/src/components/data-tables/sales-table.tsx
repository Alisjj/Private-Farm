import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function SalesTable() {
  const [filterDate, setFilterDate] = useState<string>("");

  const { data: sales, isLoading } = useQuery({
    queryKey: ["/api/sales", { startDate: filterDate, endDate: filterDate }],
  });

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
  });

  const getCustomerName = (customerId: number) => {
    const customer = (customers as any)?.find((c: any) => c.id === customerId);
    return customer?.customerName || `Customer ${customerId}`;
  };

  const getTotalQuantity = (sale: any) => {
    return (sale.gradeAQty || 0) + (sale.gradeBQty || 0) + (sale.gradeCQty || 0);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Sales Records</CardTitle>
          <div className="flex space-x-2">
            <Input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-auto"
              data-testid="input-filter-date"
            />
            <Button 
              onClick={() => setFilterDate("")}
              variant="outline"
              data-testid="button-clear-filter"
            >
              Clear
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-farm-green"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales && (sales as any)?.length > 0 ? (
                  (sales as any).map((sale: any) => (
                    <TableRow key={sale.id} className="hover:bg-gray-50">
                      <TableCell>{new Date(sale.saleDate).toLocaleDateString()}</TableCell>
                      <TableCell>{getCustomerName(sale.customerId)}</TableCell>
                      <TableCell>{getTotalQuantity(sale)} eggs</TableCell>
                      <TableCell className="font-medium">${parseFloat(sale.totalAmount).toFixed(2)}</TableCell>
                      <TableCell className="capitalize">{sale.paymentMethod}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={sale.paymentStatus === 'paid' ? 'default' : 'secondary'}
                          className={sale.paymentStatus === 'paid' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {sale.paymentStatus}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No sales records found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
