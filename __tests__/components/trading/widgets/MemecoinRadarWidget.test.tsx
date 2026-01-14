import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import MemecoinRadarWidget from '@/components/trading/widgets/MemecoinRadarWidget';

jest.mock('@/lib/hooks/useMarketData', () => ({
  useTrendingTokens: () => ({
    data: [
      {
        tokenAddress: '0x123',
        symbol: 'DOGE',
        name: 'Dogecoin',
        price: 0.08,
        priceChange24h: 15.5,
        volume24h: 5000000,
        volumeChange24h: 75,
        marketCap: 10000000,
        holders: 5000,
        riskScore: 45,
        trendingRank: 1,
        timestamp: Date.now(),
      },
    ],
    isLoading: false,
    isError: false,
  }),
  useMarketSentiment: () => ({
    data: [
      {
        tokenAddress: '0x123',
        symbol: 'DOGE',
        sentimentScore: 0.65,
        bullishPercent: 75,
        bearishPercent: 25,
        socialVolume: 10000,
        trendingRank: 1,
        timestamp: Date.now(),
      },
    ],
    isLoading: false,
    isError: false,
  }),
}));

describe('MemecoinRadarWidget', () => {
  it('should render trending tokens stats', () => {
    render(<MemecoinRadarWidget />);

    expect(screen.getByText('Trending')).toBeInTheDocument();
    expect(screen.getByText('Volume Spikes')).toBeInTheDocument();
    expect(screen.getByText('New Launches')).toBeInTheDocument();
  });

  it('should display trending token information', () => {
    render(<MemecoinRadarWidget />);

    expect(screen.getByText('DOGE')).toBeInTheDocument();
    expect(screen.getByText('Dogecoin')).toBeInTheDocument();
  });

  it('should show risk level', () => {
    render(<MemecoinRadarWidget />);

    expect(screen.getByText(/Risk:/)).toBeInTheDocument();
  });

  it('should display sentiment data', () => {
    render(<MemecoinRadarWidget />);

    expect(screen.getByText(/Sentiment:/)).toBeInTheDocument();
    expect(screen.getByText(/75% Bullish/)).toBeInTheDocument();
  });
});
