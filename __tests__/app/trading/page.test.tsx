import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TradingPage from '@/app/trading/page';

jest.mock('@/lib/hooks/useMarketData', () => ({
  useWebSocketConnection: () => ({ isConnected: true }),
  useRealtimePrices: () => ({ data: [], isLoading: false, isError: false }),
  useFundingRates: () => ({ data: [], isLoading: false, isError: false }),
  useLiquidityPools: () => ({ data: [], isLoading: false, isError: false }),
  useTrendingTokens: () => ({ data: [], isLoading: false, isError: false }),
  useMarketSentiment: () => ({ data: [], isLoading: false, isError: false }),
  usePrices: () => ({ data: [], isLoading: false, isError: false }),
}));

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

describe('TradingPage', () => {
  it('should render trading dashboard title', () => {
    render(<TradingPage />);

    expect(screen.getByText('Trading Dashboard')).toBeInTheDocument();
  });

  it('should show connection status', () => {
    render(<TradingPage />);

    expect(screen.getByText('Live')).toBeInTheDocument();
  });

  it('should render main sections', () => {
    render(<TradingPage />);

    expect(screen.getByText('Position Analytics')).toBeInTheDocument();
    expect(screen.getByText('Memecoin Radar')).toBeInTheDocument();
  });
});
