import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'top' },
  },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true },
  },
};

export default function ForecastChart({ historical = [], predicted = [], nextMonthLabel }) {
  const histLabels = historical.map((d) => d.month);
  const histSales = historical.map((d) => d.sales);
  const predLabels = nextMonthLabel ? [nextMonthLabel] : ['Next'];
  const predSales = predicted.length ? predicted : [0];

  const chartData = {
    labels: [...histLabels, ...predLabels],
    datasets: [
      {
        label: 'Historical Sales',
        data: [...histSales],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'transparent',
        tension: 0.3,
      },
      {
        label: 'Forecast',
        data: [...Array(histSales.length).fill(null), ...predSales],
        borderColor: 'rgb(16, 185, 129)',
        borderDash: [5, 5],
        backgroundColor: 'transparent',
        tension: 0.3,
      },
    ],
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Sales Forecast</h3>
      <div className="chart-container">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
