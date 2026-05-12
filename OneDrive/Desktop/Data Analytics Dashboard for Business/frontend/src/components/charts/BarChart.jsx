import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: { display: false },
  },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true },
  },
};

export default function BarChart({ data, title }) {
  const chartData = {
    labels: data?.map((d) => d.region) || [],
    datasets: [
      {
        label: 'Sales',
        data: data?.map((d) => d.sales) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
    ],
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      {title && <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>}
      <div className="chart-container">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
