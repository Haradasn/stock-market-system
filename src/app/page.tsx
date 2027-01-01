import StockQuote from '@/components/StockQuote';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Stock Market System
          </h1>
          <p className="text-lg text-gray-600">
            Real-time stock data fetching and processing
          </p>
        </div>
        
        <StockQuote />
      </div>
    </div>
  );
}
