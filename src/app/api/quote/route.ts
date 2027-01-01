import { NextRequest, NextResponse } from 'next/server';
import { DataProcessor } from '@/lib/dataProcessor';
import { ApiResponse, StockQuote } from '@/types/stock';

const API_URL = 'https://www.alphavantage.co/query';

// The free tier allows 25 requests per day and returns end-of-day data,
// so a quote is kept in memory for an hour before it is requested again.
const CACHE_MS = 60 * 60 * 1000;
const cache = new Map<string, { quote: StockQuote; expires: number }>();

function fail(error: string, status: number) {
  return NextResponse.json<ApiResponse<StockQuote>>({ error }, { status });
}

export async function GET(request: NextRequest) {
  const symbol = (request.nextUrl.searchParams.get('symbol') ?? '').toUpperCase();
  if (!DataProcessor.validateSymbol(symbol)) {
    return fail('Enter a symbol of 1 to 5 letters.', 400);
  }

  const apiKey = process.env.ALPHAVANTAGE_API_KEY;
  if (!apiKey) {
    return fail('No API key is set. Set ALPHAVANTAGE_API_KEY as described in the README, then restart the server.', 503);
  }

  const cached = cache.get(symbol);
  if (cached && cached.expires > Date.now()) {
    return NextResponse.json<ApiResponse<StockQuote>>({ data: cached.quote });
  }

  let body: Record<string, unknown>;
  try {
    const params = new URLSearchParams({ function: 'GLOBAL_QUOTE', symbol, apikey: apiKey });
    const response = await fetch(`${API_URL}?${params}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return fail('Alpha Vantage returned an error. Try again later.', 502);
    body = await response.json();
  } catch {
    return fail('Could not reach Alpha Vantage. Try again later.', 502);
  }

  // Messages from Alpha Vantage can contain the API key, so they are never passed on or logged.
  const notice = String(body['Information'] ?? body['Note'] ?? '');
  if (/rate limit|per day|per minute|per second|call frequency/i.test(notice)) {
    return fail('The Alpha Vantage request limit has been reached (free keys: 25 requests per day). Try again later.', 429);
  }
  if (/demo/i.test(notice)) {
    return fail('The demo key only works for IBM. Set your own API key to look up other symbols.', 403);
  }
  if (notice || body['Error Message']) {
    return fail('Alpha Vantage rejected the request. Check the API key and the symbol.', 502);
  }

  const raw = body['Global Quote'] as Record<string, string> | undefined;
  if (!raw?.['05. price']) return fail(`No quote was found for ${symbol}.`, 404);

  const quote: StockQuote = {
    symbol: raw['01. symbol'],
    open: Number(raw['02. open']),
    high: Number(raw['03. high']),
    low: Number(raw['04. low']),
    price: Number(raw['05. price']),
    volume: Number(raw['06. volume']),
    latestTradingDay: raw['07. latest trading day'],
    previousClose: Number(raw['08. previous close']),
    change: Number(raw['09. change']),
    changePercent: parseFloat(raw['10. change percent']),
  };
  cache.set(symbol, { quote, expires: Date.now() + CACHE_MS });
  return NextResponse.json<ApiResponse<StockQuote>>({ data: quote });
}
