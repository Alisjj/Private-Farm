import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function SalesChart() {
  const endDate = new Date().toISOString().split('T')[0];
  const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const { data: salesStats, isLoading } = useQuery({
    queryKey: ["/api/analytics/sales", { startDate, endDate }],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Daily Sales Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-farm-amber"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const data = {
    labels: (salesStats as any)?.map((stat: any) => new Date(stat.date).toLocaleDateString()) || [],
    datasets: [
      {
        label: 'Revenue ($)',
        data: (salesStats as any)?.map((stat: any) => parseFloat(stat.totalAmount)) || [],
        backgroundColor: '#FFA726',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Sales Revenue</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <Bar data={data} options={options} />
        </div>
      </CardContent>
    </Card>
  );
}
