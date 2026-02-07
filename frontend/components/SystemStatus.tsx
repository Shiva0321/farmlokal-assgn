'use client';

import { useEffect, useState } from 'react';
import { systemApi } from '@/lib/api';
import { HealthResponse, MetricsResponse } from '@/lib/types';
import { Activity, Server, Database, CheckCircle, XCircle, Clock, Cpu, HardDrive } from 'lucide-react';
import clsx from 'clsx';

export default function SystemStatus() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [healthData, metricsData] = await Promise.all([
        systemApi.getHealth(),
        systemApi.getMetrics(),
      ]);
      setHealth(healthData);
      setMetrics(metricsData);
      setError(null);
    } catch (err) {
      setError('Failed to fetch system status');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const formatMemory = (bytes: number) => {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600">
        <div className="flex items-center gap-2">
          <XCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-green-600" />
          System Status
        </h2>
        <span className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleTimeString()}
        </span>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* Health Status */}
        <div className={clsx(
          'p-4 rounded-lg border',
          health?.status === 'healthy' 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        )}>
          <div className="flex items-center gap-2 mb-2">
            {health?.status === 'healthy' ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600" />
            )}
            <span className="text-sm font-medium text-gray-600">API Status</span>
          </div>
          <p className={clsx(
            'text-xl font-bold capitalize',
            health?.status === 'healthy' ? 'text-green-700' : 'text-red-700'
          )}>
            {health?.status || 'Unknown'}
          </p>
        </div>

        {/* Uptime */}
        <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-gray-600">Uptime</span>
          </div>
          <p className="text-xl font-bold text-gray-900">
            {metrics ? formatUptime(metrics.data.uptime) : '-'}
          </p>
        </div>

        {/* Memory */}
        <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 mb-2">
            <Cpu className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-gray-600">Heap Used</span>
          </div>
          <p className="text-xl font-bold text-gray-900">
            {metrics ? formatMemory(metrics.data.memory.heapUsed) : '-'}
          </p>
        </div>

        {/* RSS Memory */}
        <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-gray-600">RSS Memory</span>
          </div>
          <p className="text-xl font-bold text-gray-900">
            {metrics ? formatMemory(metrics.data.memory.rss) : '-'}
          </p>
        </div>
      </div>

      {/* Circuit Breakers */}
      {metrics && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Circuit Breakers</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(metrics.data.circuitBreakers).map(([name, stats]) => (
              <div 
                key={name}
                className={clsx(
                  'p-4 rounded-lg border',
                  {
                    'bg-green-50 border-green-200': stats.state === 'CLOSED',
                    'bg-red-50 border-red-200': stats.state === 'OPEN',
                    'bg-yellow-50 border-yellow-200': stats.state === 'HALF_OPEN',
                  }
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{name.toUpperCase()}</span>
                  <span className={clsx(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    {
                      'bg-green-100 text-green-700': stats.state === 'CLOSED',
                      'bg-red-100 text-red-700': stats.state === 'OPEN',
                      'bg-yellow-100 text-yellow-700': stats.state === 'HALF_OPEN',
                    }
                  )}>
                    {stats.state}
                  </span>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  <span>Failures: {stats.failures}</span>
                  <span className="mx-2">|</span>
                  <span>Successes: {stats.successes}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
