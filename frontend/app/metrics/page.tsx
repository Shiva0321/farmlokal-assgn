import SystemStatus from '@/components/SystemStatus';
import { Activity, Server, Database, Zap } from 'lucide-react';

export default function MetricsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Activity className="w-7 h-7 text-green-600" />
          System Metrics
        </h1>
        <p className="mt-1 text-gray-600">
          Monitor API health, performance, and system resources
        </p>
      </div>

      {/* System Status Component */}
      <SystemStatus />

      {/* API Features */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Server className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">High Performance</h3>
          <p className="text-sm text-gray-600">
            Optimized for P95 response time under 200ms with Redis caching and 
            efficient database queries.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <Database className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Scalable Database</h3>
          <p className="text-sm text-gray-600">
            MySQL with optimized indexes, cursor-based pagination, and 
            connection pooling for 1M+ records.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
            <Zap className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Reliability</h3>
          <p className="text-sm text-gray-600">
            Circuit breakers, retry with exponential backoff, and rate limiting
            for robust API operations.
          </p>
        </div>
      </div>

      {/* API Endpoints */}
      <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">API Endpoints</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-4 font-medium text-gray-600">Method</th>
                <th className="text-left py-2 px-4 font-medium text-gray-600">Endpoint</th>
                <th className="text-left py-2 px-4 font-medium text-gray-600">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-2 px-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">GET</span></td>
                <td className="py-2 px-4 font-mono text-gray-900">/api/products</td>
                <td className="py-2 px-4 text-gray-600">List products with pagination, filters, sorting</td>
              </tr>
              <tr>
                <td className="py-2 px-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">GET</span></td>
                <td className="py-2 px-4 font-mono text-gray-900">/api/products/:id</td>
                <td className="py-2 px-4 text-gray-600">Get single product by ID</td>
              </tr>
              <tr>
                <td className="py-2 px-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">GET</span></td>
                <td className="py-2 px-4 font-mono text-gray-900">/api/products/categories</td>
                <td className="py-2 px-4 text-gray-600">List all product categories</td>
              </tr>
              <tr>
                <td className="py-2 px-4"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">POST</span></td>
                <td className="py-2 px-4 font-mono text-gray-900">/api/oauth/token</td>
                <td className="py-2 px-4 text-gray-600">Get OAuth2 access token</td>
              </tr>
              <tr>
                <td className="py-2 px-4"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">POST</span></td>
                <td className="py-2 px-4 font-mono text-gray-900">/api/webhooks/receive</td>
                <td className="py-2 px-4 text-gray-600">Receive webhook events</td>
              </tr>
              <tr>
                <td className="py-2 px-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">GET</span></td>
                <td className="py-2 px-4 font-mono text-gray-900">/api/health</td>
                <td className="py-2 px-4 text-gray-600">Health check endpoint</td>
              </tr>
              <tr>
                <td className="py-2 px-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">GET</span></td>
                <td className="py-2 px-4 font-mono text-gray-900">/api/metrics</td>
                <td className="py-2 px-4 text-gray-600">System metrics endpoint</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
