import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import styled from 'styled-components';

const ChartShell = styled.div`
  width: 100%;
  height: 280px;
  margin: 16px 0 24px;
`;

const ChartTitle = styled.h3`
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
`;

const ChartHint = styled.p`
  margin: 0 0 12px;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.45);
`;

/** Sample amortization-style series for interview demos (Recharts). */
const SAMPLE_SERIES = [
  { month: '1', balance: 120000, payment: 4200 },
  { month: '6', balance: 102000, payment: 4200 },
  { month: '12', balance: 84000, payment: 4200 },
  { month: '18', balance: 64000, payment: 4200 },
  { month: '24', balance: 42000, payment: 4200 },
  { month: '30', balance: 18000, payment: 4200 },
  { month: '36', balance: 0, payment: 4200 },
];

/**
 * Data visualization via Recharts — line chart for credit term / balance trend.
 */
export const CreditTermsChart = () => {
  return (
    <div>
      <ChartTitle>Illustrative loan balance over term</ChartTitle>
      <ChartHint>
        Recharts LineChart — maps series data to axes (data visualization competency)
      </ChartHint>
      <ChartShell>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={SAMPLE_SERIES}
            margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" label={{ value: 'Month', position: 'insideBottom', offset: -2 }} />
            <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
            <Tooltip
              formatter={(value: number, name: string) => [
                `${value.toLocaleString('uk-UA')} ₴`,
                name === 'balance' ? 'Balance' : 'Payment',
              ]}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="balance"
              name="Balance"
              stroke="#cf1322"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="payment"
              name="Payment"
              stroke="#1890ff"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartShell>
    </div>
  );
};

export default CreditTermsChart;
