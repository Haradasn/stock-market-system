import axios from 'axios';
import { StockQuote, HistoricalData, ApiResponse } from '@/types/stock';

class StockApiService {
  private baseUrl = 'https://query1.finance.yahoo.com/v8/finance/chart/';
  private quotesUrl = 'https://query1.finance.yahoo.com/v7/finance/quote';
  
  async getQuote(symbol: string): Promise<ApiResponse<StockQuote>> {
    try {
      const response = await axios.get(`${this.quotesUrl}?symbols=${symbol}`);
      const quote = response.data.quoteResponse.result[0];
      
      if (!quote) {
        return {
          data: {} as StockQuote,
          success: false,
          error: 'Symbol not found'
        };
      }

      const stockQuote: StockQuote = {
        symbol: quote.symbol,
        price: quote.regularMarketPrice,
        change: quote.regularMarketChange,
        changePercent: quote.regularMarketChangePercent,
        volume: quote.regularMarketVolume,
        marketCap: quote.marketCap,
        previousClose: quote.regularMarketPreviousClose,
        open: quote.regularMarketOpen,
        high: quote.regularMarketDayHigh,
        low: quote.regularMarketDayLow,
        timestamp: Date.now()
      };

      return {
        data: stockQuote,
        success: true
      };
    } catch (error) {
      return {
        data: {} as StockQuote,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch quote'
      };
    }
  }

  async getHistoricalData(symbol: string, period: string = '1mo'): Promise<ApiResponse<HistoricalData[]>> {
    try {
      const response = await axios.get(`${this.baseUrl}${symbol}?period1=0&period2=9999999999&interval=1d`);
      const result = response.data.chart.result[0];
      
      if (!result) {
        return {
          data: [],
          success: false,
          error: 'No historical data found'
        };
      }

      const timestamps = result.timestamp;
      const quotes = result.indicators.quote[0];
      
      const historicalData: HistoricalData[] = timestamps.map((timestamp: number, index: number) => ({
        date: new Date(timestamp * 1000).toISOString().split('T')[0],
        open: quotes.open[index] || 0,
        high: quotes.high[index] || 0,
        low: quotes.low[index] || 0,
        close: quotes.close[index] || 0,
        volume: quotes.volume[index] || 0
      })).filter(data => data.close > 0);

      return {
        data: historicalData,
        success: true
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch historical data'
      };
    }
  }

  async getMultipleQuotes(symbols: string[]): Promise<ApiResponse<StockQuote[]>> {
    try {
      const symbolsStr = symbols.join(',');
      const response = await axios.get(`${this.quotesUrl}?symbols=${symbolsStr}`);
      const quotes = response.data.quoteResponse.result;

      const stockQuotes: StockQuote[] = quotes.map((quote: any) => ({
        symbol: quote.symbol,
        price: quote.regularMarketPrice,
        change: quote.regularMarketChange,
        changePercent: quote.regularMarketChangePercent,
        volume: quote.regularMarketVolume,
        marketCap: quote.marketCap,
        previousClose: quote.regularMarketPreviousClose,
        open: quote.regularMarketOpen,
        high: quote.regularMarketDayHigh,
        low: quote.regularMarketDayLow,
        timestamp: Date.now()
      }));

      return {
        data: stockQuotes,
        success: true
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch quotes'
      };
    }
  }
}

export const stockApi = new StockApiService();