import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const EDITORIAL_PALETTE = [
  '#173F35',
  '#E47B50',
  '#4F7D6B',
  '#D49B4B',
  '#7A9B8E',
  '#9F5740',
  '#A5BBAE',
];
