import useSWR from 'swr';
import { ApiResponse, StockQuote } from '@/types/stock';

async function fetchQuote(url: string): Promise<StockQuote> {
  const response = await fetch(url);
  const body: ApiResponse<StockQuote> = await response.json();
  if (!body.data) throw new Error(body.error ?? 'Failed to fetch quote');
  return body.data;
}

export function useStockQuote(symbol: string) {
  // Free API keys allow 25 requests per day, so nothing is fetched automatically.
  const { data, error, isLoading } = useSWR<StockQuote, Error>(
    symbol ? `/api/quote?symbol=${encodeURIComponent(symbol)}` : null,
    fetchQuote,
    {
      refreshInterval: 0,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateIfStale: false,
      shouldRetryOnError: false,
    }
  );

  return { quote: data, isLoading, error };
}
