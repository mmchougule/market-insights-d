import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import MarketInsightsDashboard from '@/components/trading/MarketInsightsDashboard';

// Mock the hooks
jest.mock('@/lib/hooks/useMarketData', () => ({
  useWebSocketConnection: () => ({ isConnected: true }),
  useRealtimePrices: () => ({
    data: [
      {
        tokenAddress: '0x123',
        symbol: 'BTC',
        name: 'Bitcoin',
        price: 50000,
        priceChange24h: 5.5,
        volume24h: 1000000,
        marketCap: 1000000000,
        timestamp: Date.now(),
      },
    ],
    isLoading: false,
    isError: false,
  }),
  useFundingRates: () => ({
    data: [],
    isLoading: false,
    isError: false,
  }),
  useLiquidityPools: () => ({
    data: [],
    isLoading: false,
    isError: false,
  }),
}));

// Mock recharts to avoid rendering issues in tests
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  LineChart: ({ children }: any) => <div>{children}</div>,
  BarChart: ({ children }: any) => <div>{children}</div>,
  Line: () => <div />,
  Bar: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />,
  Cell: () => <div />,
}));

describe('MarketInsightsDashboard', () => {
  it('should render dashboard title', () => {
    render(<MarketInsightsDashboard />);

    expect(
      screen.getByText('Market Insights Dashboard')
    ).toBeInTheDocument();
  });

  it('should show connection status', () => {
    render(<MarketInsightsDashboard />);

    expect(screen.getByText('Live')).toBeInTheDocument();
  });

  it('should render all widget sections', () => {
    render(<MarketInsightsDashboard />);

    expect(screen.getByText('Price Chart')).toBeInTheDocument();
    expect(screen.getByText('Funding Rates')).toBeInTheDocument();
    expect(screen.getByText('Liquidity Heatmap')).toBeInTheDocument();
  });
});
