"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, BarChart3, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MonthlyData {
  month: string;
  order_count: number;
  plan_qty: number;
  actual_qty: number;
  completion_rate: string;
}

export default function ReportDashboard() {
  const [data, setData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/mes/report-dashboard");
      const result = await res.json();
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const totalOrders = data.reduce((sum, d) => sum + d.order_count, 0);
  const totalPlan = data.reduce((sum, d) => sum + d.plan_qty, 0);
  const totalActual = data.reduce((sum, d) => sum + d.actual_qty, 0);
  const avgCompletion = data.length > 0 
    ? (data.reduce((sum, d) => sum + parseFloat(d.completion_rate), 0) / data.length).toFixed(1)
    : "0.0";

  // Chart dimensions
  const maxValue = Math.max(...data.map(d => d.order_count), 1);
  const chartHeight = 300;
  const barWidth = Math.max(40, Math.min(60, 600 / data.length));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400">
        加载失败: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
          <ClipboardCheck className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            计划完成情况
          </h1>
          <p className="text-sm text-gray-500">年度工单统计报表</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <BarChart3 className="h-4 w-4" />
            <span className="text-sm">工单总数</span>
          </div>
          <div className="text-2xl font-bold text-white">{totalOrders}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm">计划数量</span>
          </div>
          <div className="text-2xl font-bold text-blue-400">{totalPlan.toLocaleString()}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <TrendingDown className="h-4 w-4" />
            <span className="text-sm">完成数量</span>
          </div>
          <div className="text-2xl font-bold text-green-400">{totalActual.toLocaleString()}</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Minus className="h-4 w-4" />
            <span className="text-sm">平均完成率</span>
          </div>
          <div className={`text-2xl font-bold ${parseFloat(avgCompletion) >= 80 ? 'text-green-400' : parseFloat(avgCompletion) >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
            {avgCompletion}%
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
        <h2 className="text-lg font-semibold text-white mb-6">月度工单数量统计</h2>
        
        {data.length > 0 ? (
          <div className="flex items-end justify-around gap-2" style={{ height: chartHeight }}>
            {data.map((item, index) => (
              <div key={item.month} className="flex flex-col items-center flex-1">
                <div className="text-xs text-purple-400 font-medium mb-2">{item.order_count}</div>
                <div 
                  className="w-full max-w-[50px] bg-gradient-to-t from-purple-600 to-pink-500 rounded-t-md transition-all duration-500 hover:from-purple-500 hover:to-pink-400"
                  style={{ 
                    height: `${(item.order_count / maxValue) * (chartHeight - 40)}px`,
                    animationDelay: `${index * 100}ms`
                  }}
                  title={`${item.month}: ${item.order_count} 个工单`}
                ></div>
                <div className="text-xs text-gray-400 mt-2">{item.month}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-48 text-gray-500">
            暂无数据
          </div>
        )}
      </div>

      {/* Detail Table */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
        <h2 className="text-lg font-semibold text-white mb-4">月度明细</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">月份</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">工单数</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">计划数量</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">完成数量</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">完成率</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.month} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 px-4 text-white font-medium">{item.month}</td>
                  <td className="py-3 px-4 text-right text-gray-300">{item.order_count}</td>
                  <td className="py-3 px-4 text-right text-blue-400">{item.plan_qty.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right text-green-400">{item.actual_qty.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      parseFloat(item.completion_rate) >= 80 
                        ? 'bg-green-500/20 text-green-400' 
                        : parseFloat(item.completion_rate) >= 50 
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                    }`}>
                      {item.completion_rate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-white/5">
                <td className="py-3 px-4 text-white font-bold">合计</td>
                <td className="py-3 px-4 text-right text-white font-bold">{totalOrders}</td>
                <td className="py-3 px-4 text-right text-blue-400 font-bold">{totalPlan.toLocaleString()}</td>
                <td className="py-3 px-4 text-right text-green-400 font-bold">{totalActual.toLocaleString()}</td>
                <td className="py-3 px-4 text-right">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    parseFloat(avgCompletion) >= 80 
                      ? 'bg-green-500/20 text-green-400' 
                      : parseFloat(avgCompletion) >= 50 
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                  }`}>
                    {avgCompletion}%
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
