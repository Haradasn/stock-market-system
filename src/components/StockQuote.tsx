'use client';

import { useState } from 'react';
import { useStockQuote } from '@/hooks/useStock';
import { DataProcessor } from '@/lib/dataProcessor';

export default function StockQuote() {
  const [symbol, setSymbol] = useState('AAPL');
  const { quote, isLoading, error, refresh } = useStockQuote(symbol);

  const handleSymbolChange = (newSymbol: string) => {
    if (DataProcessor.validateSymbol(newSymbol) || newSymbol === '') {
      setSymbol(newSymbol.toUpperCase());
    }
  };

  const isPositive = quote?.change >= 0;
  const marketStatus = DataProcessor.getMarketStatus();

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Stock Symbol
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={symbol}
            onChange={(e) => handleSymbolChange(e.target.value)}
            placeholder="Enter symbol (e.g., AAPL)"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={5}
          />
          <button
            onClick={() => refresh()}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="mb-2">
        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
          marketStatus === 'OPEN' ? 'bg-green-100 text-green-800' :
          marketStatus === 'PRE_MARKET' ? 'bg-yellow-100 text-yellow-800' :
          marketStatus === 'AFTER_HOURS' ? 'bg-blue-100 text-blue-800' :
          'bg-red-100 text-red-800'
        }`}>
          Market {marketStatus.replace('_', ' ')}
        </span>
      </div>

      {isLoading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error.message}
        </div>
      )}

      {quote && !isLoading && (
        <div className="space-y-3">
          <div className="border-b pb-3">
            <h2 className="text-2xl font-bold text-gray-900">{quote.symbol}</h2>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900">
                {DataProcessor.formatPrice(quote.price)}
              </span>
              <span className={`text-lg font-medium ${
                isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                {isPositive ? '+' : ''}{DataProcessor.formatPrice(quote.change)}
              </span>
              <span className={`text-lg font-medium ${
                isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                ({DataProcessor.formatPercentage(quote.changePercent)})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Open:</span>
              <span className="float-right font-medium">
                {DataProcessor.formatPrice(quote.open)}
              </span>
            </div>
            <div>
              <span className="text-gray-500">High:</span>
              <span className="float-right font-medium">
                {DataProcessor.formatPrice(quote.high)}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Low:</span>
              <span className="float-right font-medium">
                {DataProcessor.formatPrice(quote.low)}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Previous Close:</span>
              <span className="float-right font-medium">
                {DataProcessor.formatPrice(quote.previousClose)}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Volume:</span>
              <span className="float-right font-medium">
                {DataProcessor.formatVolume(quote.volume)}
              </span>
            </div>
            {quote.marketCap && (
              <div>
                <span className="text-gray-500">Market Cap:</span>
                <span className="float-right font-medium">
                  {DataProcessor.formatVolume(quote.marketCap)}
                </span>
              </div>
            )}
          </div>

          <div className="text-xs text-gray-400 text-center pt-2">
            Last updated: {new Date(quote.timestamp).toLocaleTimeString()}
          </div>
        </div>
      )}
    </div>
  );
}