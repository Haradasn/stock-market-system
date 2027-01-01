import { StockQuote, HistoricalData } from '@/types/stock';
import { format } from 'date-fns';

export class DataProcessor {
  static validateSymbol(symbol: string): boolean {
    return /^[A-Z]{1,5}$/.test(symbol.toUpperCase());
  }

  static formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price);
  }

  static formatPercentage(percent: number): string {
    const sign = percent >= 0 ? '+' : '';
    return `${sign}${percent.toFixed(2)}%`;
  }

  static formatVolume(volume: number): string {
    if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`;
    if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`;
    if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`;
    return volume.toString();
  }

  static calculateMovingAverage(data: HistoricalData[], period: number): number[] {
    const movingAverages: number[] = [];
    
    for (let i = period - 1; i < data.length; i++) {
      const sum = data.slice(i - period + 1, i + 1)
        .reduce((acc, item) => acc + item.close, 0);
      movingAverages.push(sum / period);
    }
    
    return movingAverages;
  }

  static calculateRSI(data: HistoricalData[], period: number = 14): number[] {
    if (data.length < period + 1) return [];

    const gains: number[] = [];
    const losses: number[] = [];

    for (let i = 1; i < data.length; i++) {
      const change = data[i].close - data[i - 1].close;
      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
    }

    const rsi: number[] = [];
    let avgGain = gains.slice(0, period).reduce((a, b) => a + b) / period;
    let avgLoss = losses.slice(0, period).reduce((a, b) => a + b) / period;

    if (avgLoss === 0) {
      rsi.push(100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(100 - (100 / (1 + rs)));
    }

    for (let i = period; i < gains.length; i++) {
      avgGain = (avgGain * (period - 1) + gains[i]) / period;
      avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
      
      if (avgLoss === 0) {
        rsi.push(100);
      } else {
        const rs = avgGain / avgLoss;
        rsi.push(100 - (100 / (1 + rs)));
      }
    }

    return rsi;
  }

  static getMarketStatus(): 'OPEN' | 'CLOSED' | 'PRE_MARKET' | 'AFTER_HOURS' {
    const now = new Date();
    const easternTime = new Date(now.toLocaleString("en-US", {timeZone: "America/New_York"}));
    const hour = easternTime.getHours();
    const minute = easternTime.getMinutes();
    const day = easternTime.getDay();
    
    // Weekend
    if (day === 0 || day === 6) return 'CLOSED';
    
    // Market hours: 9:30 AM - 4:00 PM ET
    if (hour > 9 || (hour === 9 && minute >= 30)) {
      if (hour < 16) return 'OPEN';
    }
    
    // Pre-market: 4:00 AM - 9:30 AM ET
    if (hour >= 4 && (hour < 9 || (hour === 9 && minute < 30))) {
      return 'PRE_MARKET';
    }
    
    // After hours: 4:00 PM - 8:00 PM ET
    if (hour >= 16 && hour < 20) {
      return 'AFTER_HOURS';
    }
    
    return 'CLOSED';
  }

  static sortStocksByPerformance(stocks: StockQuote[], ascending = false): StockQuote[] {
    return [...stocks].sort((a, b) => {
      const comparison = a.changePercent - b.changePercent;
      return ascending ? comparison : -comparison;
    });
  }

  static filterStocksByVolume(stocks: StockQuote[], minVolume: number): StockQuote[] {
    return stocks.filter(stock => stock.volume >= minVolume);
  }

  static getVolatility(data: HistoricalData[]): number {
    if (data.length < 2) return 0;

    const returns = data.slice(1).map((item, index) => 
      (item.close - data[index].close) / data[index].close
    );

    const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
    
    return Math.sqrt(variance) * Math.sqrt(252); // Annualized volatility
  }
}