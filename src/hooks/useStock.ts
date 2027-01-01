import useSWR from 'swr';
import { stockApi } from '@/lib/stockApi';
import { StockQuote, HistoricalData } from '@/types/stock';

const REFRESH_INTERVAL = 60000; // 1 minute for real-time updates

export function useStockQuote(symbol: string) {
  const { data, error, isLoading, mutate } = useSWR(
    symbol ? `quote-${symbol}` : null,
    async () => {
      const response = await stockApi.getQuote(symbol);
      if (!response.success) throw new Error(response.error);
      return response.data;
    },
    {
      refreshInterval: REFRESH_INTERVAL,
      revalidateOnFocus: true,
      dedupingInterval: 30000,
    }
  );

  return {
    quote: data as StockQuote,
    isLoading,
    error,
    refresh: mutate,
  };
}

export function useHistoricalData(symbol: string, period: string = '1mo') {
  const { data, error, isLoading, mutate } = useSWR(
    symbol ? `historical-${symbol}-${period}` : null,
    async () => {
      const response = await stockApi.getHistoricalData(symbol, period);
      if (!response.success) throw new Error(response.error);
      return response.data;
    },
    {
      refreshInterval: 5 * 60 * 1000, // 5 minutes for historical data
      revalidateOnFocus: false,
      dedupingInterval: 2 * 60 * 1000, // 2 minutes
    }
  );

  return {
    data: data as HistoricalData[],
    isLoading,
    error,
    refresh: mutate,
  };
}

export function useMultipleQuotes(symbols: string[]) {
  const symbolsKey = symbols.sort().join(',');
  
  const { data, error, isLoading, mutate } = useSWR(
    symbols.length > 0 ? `quotes-${symbolsKey}` : null,
    async () => {
      const response = await stockApi.getMultipleQuotes(symbols);
      if (!response.success) throw new Error(response.error);
      return response.data;
    },
    {
      refreshInterval: REFRESH_INTERVAL,
      revalidateOnFocus: true,
      dedupingInterval: 30000,
    }
  );

  return {
    quotes: data as StockQuote[],
    isLoading,
    error,
    refresh: mutate,
  };
}