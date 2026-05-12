import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = [
  'rgba(59, 130, 246, 0.8)',
  'rgba(16, 185, 129, 0.8)',
  'rgba(245, 158, 11, 0.8)',
  'rgba(239, 68, 68, 0.8)',
  'rgba(139, 92, 246, 0.8)',
  'rgba(236, 72, 153, 0.8)',
];

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'right' },
    title: { display: false },
  },
};

export default function PieChart({ data, title }) {
  const chartData = {
    labels: data?.map((d) => d.category) || [],
    datasets: [
      {
        data: data?.map((d) => d.sales) || [],
        backgroundColor: data?.map((_, i) => COLORS[i % COLORS.length]) || [],
        borderWidth: 1,
      },
    ],
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      {title && <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>}
      <div className="chart-container">
        <Pie data={chartData} options={options} />
      </div>
    </div>
  );
}
