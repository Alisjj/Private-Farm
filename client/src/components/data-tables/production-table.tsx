import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ProductionTable() {
  const [filterDate, setFilterDate] = useState<string>("");

  const { data: logs, isLoading } = useQuery({
    queryKey: ["/api/daily-logs", { date: filterDate }],
  });

  const { data: houses } = useQuery({
    queryKey: ["/api/houses"],
  });

  const getHouseName = (houseId: number) => {
    const house = (houses as any)?.find((h: any) => h.id === houseId);
    return house?.houseName || `House ${houseId}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Production Logs</CardTitle>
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
                  <TableHead>House</TableHead>
                  <TableHead>Grade A</TableHead>
                  <TableHead>Grade B</TableHead>
                  <TableHead>Grade C</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Feed (kg)</TableHead>
                  <TableHead>Mortality</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs && (logs as any)?.length > 0 ? (
                  (logs as any).map((log: any) => (
                    <TableRow key={log.id} className="hover:bg-gray-50">
                      <TableCell>{new Date(log.logDate).toLocaleDateString()}</TableCell>
                      <TableCell>{getHouseName(log.houseId)}</TableCell>
                      <TableCell>{log.eggsGradeA}</TableCell>
                      <TableCell>{log.eggsGradeB}</TableCell>
                      <TableCell>{log.eggsGradeC}</TableCell>
                      <TableCell className="font-medium">{log.eggsTotal}</TableCell>
                      <TableCell>{parseFloat(log.feedGivenKg || '0').toFixed(1)}</TableCell>
                      <TableCell>{log.mortalityCount}</TableCell>
                      <TableCell className="max-w-xs truncate">{log.notes || '-'}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                      No production logs found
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
