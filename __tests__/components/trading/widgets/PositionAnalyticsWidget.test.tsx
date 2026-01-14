import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PositionAnalyticsWidget from '@/components/trading/widgets/PositionAnalyticsWidget';

jest.mock('@/lib/hooks/useMarketData', () => ({
  usePrices: () => ({
    data: [
      {
        tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
        symbol: 'BTC',
        name: 'Bitcoin',
        price: 45000,
        priceChange24h: 2.27,
        volume24h: 1000000,
        marketCap: 1000000000,
        timestamp: Date.now(),
      },
    ],
    isLoading: false,
    isError: false,
  }),
}));

describe('PositionAnalyticsWidget', () => {
  it('should render position analytics metrics', () => {
    render(<PositionAnalyticsWidget />);

    expect(screen.getByText('Total Value')).toBeInTheDocument();
    expect(screen.getByText('Total PnL')).toBeInTheDocument();
    expect(screen.getByText('Risk Score')).toBeInTheDocument();
    expect(screen.getByText('Margin Usage')).toBeInTheDocument();
  });

  it('should display open positions', () => {
    render(<PositionAnalyticsWidget />);

    expect(screen.getByText('Open Positions')).toBeInTheDocument();
  });

  it('should show position details', () => {
    render(<PositionAnalyticsWidget />);

    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText('ETH')).toBeInTheDocument();
  });
});
