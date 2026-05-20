"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { 
  Clock,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

interface StopRecord {
  id?: number;
  stop_type: string;
  category_id?: string;
  category_name?: string;
  description?: string;
  start_time: string;
  end_time?: string;
  status: string;
  operator?: string;
}

interface Category {
  id: string;
  name: string;
  parent_id?: string;
  level: number;
}

export default function StopRecordsPage() {
  const [records, setRecords] = useState<StopRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("memory");
  
  // Filters
  const [dateFilter, setDateFilter] = useState("");  // 空=显示所有
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subCategoryFilter, setSubCategoryFilter] = useState("all");
  const [operatorFilter, setOperatorFilter] = useState("all");

  // Load categories
  useEffect(() => {
    fetch("/api/mes/categories")
      .then(r => r.json())
      .then(d => {
        if (d.data) setCategories(d.data);
        if (d.mode) setMode(d.mode);
      });
  }, []);

  // Load records
  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/mes/stops");
      const data = await res.json();
      if (data.data) {
        setRecords(data.data);
      }
      if (data.mode) setMode(data.mode);
    } catch (e) {
      console.error("Failed to load:", e);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  // Get unique operators
  const operators = [...new Set(records.map(r => r.operator).filter(Boolean))];
  
  // Get level 1 categories
  const level1Categories = categories.filter(c => c.level === 1);
  // Get level 2 categories based on selected level 1
  const level2Categories = categories.filter(c => c.level === 2 && c.parent_id === categoryFilter);

  // Filter records
  const filteredRecords = records.filter(r => {
    // Date filter
    if (dateFilter) {
      const recordDate = new Date(r.start_time).toISOString().split('T')[0];
      if (recordDate !== dateFilter) return false;
    }
    // Type filter
    if (typeFilter !== "all" && r.stop_type !== typeFilter) return false;
    // Category filter - check both category_id and category_name
    if (categoryFilter !== "all") {
      const catId = r.category_id || "";
      const catName = r.category_name || "";
      // Check if category_id starts with selected filter OR category_name matches
      const matchesCategory = catId.startsWith(categoryFilter) || catName === level1Categories.find(c => c.id === categoryFilter)?.name;
      if (!matchesCategory) return false;
    }
    // SubCategory filter
    if (subCategoryFilter !== "all" && r.category_id !== subCategoryFilter) return false;
    // Operator filter
    if (operatorFilter !== "all" && r.operator !== operatorFilter) return false;
    
    return true;
  }).sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());

  // Date navigation
  const changeDate = (days: number) => {
    const current = dateFilter || new Date().toISOString().split('T')[0];
    const d = new Date(current);
    d.setDate(d.getDate() + days);
    setDateFilter(d.toISOString().split('T')[0]);
  };

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime).getTime();
    const end = endTime ? new Date(endTime).getTime() : Date.now();
    const diff = Math.floor((end - start) / 1000);
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">停机记录</h1>
          <p className="text-gray-400 text-sm mt-1">查询历史停机记录与统计分析</p>
        </div>
        <Badge variant="outline" className={mode === "database" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}>
          {mode === "database" ? "数据库" : "内存"}
        </Badge>
      </div>

      {/* Filters */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="py-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => changeDate(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Input 
                type="date" 
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
                className="w-40 bg-gray-800 border-gray-700"
              />
              <Button variant="outline" size="sm" onClick={() => changeDate(1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <Select value={typeFilter} onValueChange={(v) => { if (v) setTypeFilter(v); }}>
              <SelectTrigger className="w-32 bg-gray-800 border-gray-700">
                <SelectValue placeholder="停机类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="planned">计划停机</SelectItem>
                <SelectItem value="unplanned">异常停机</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={v => { if (v) { setCategoryFilter(v); setSubCategoryFilter("all"); } }}>
              <SelectTrigger className="w-40 bg-gray-800 border-gray-700">
                <SelectValue placeholder="异常大类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部大类</SelectItem>
                {level1Categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={subCategoryFilter} onValueChange={(v) => { if (v) setSubCategoryFilter(v); }}>
              <SelectTrigger className="w-40 bg-gray-800 border-gray-700">
                <SelectValue placeholder="异常小类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部小类</SelectItem>
                {level2Categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={operatorFilter} onValueChange={(v) => { if (v) setOperatorFilter(v); }}>
              <SelectTrigger className="w-32 bg-gray-800 border-gray-700">
                <SelectValue placeholder="执行人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部人员</SelectItem>
                {operators.map(op => (
                  <SelectItem key={op} value={op!}>{op}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => { setDateFilter(new Date().toISOString().split('T')[0]); setTypeFilter("all"); setCategoryFilter("all"); setSubCategoryFilter("all"); setOperatorFilter("all"); }}>
              <Filter className="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-4">
            <div className="text-2xl font-bold">{filteredRecords.length}</div>
            <div className="text-gray-400 text-sm">记录总数</div>
          </CardContent>
        </Card>
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-green-400">
              {filteredRecords.filter(r => r.stop_type === "planned").length}
            </div>
            <div className="text-gray-400 text-sm">计划停机</div>
          </CardContent>
        </Card>
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-red-400">
              {filteredRecords.filter(r => r.stop_type === "unplanned").length}
            </div>
            <div className="text-gray-400 text-sm">异常停机</div>
          </CardContent>
        </Card>
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-yellow-400">
              {filteredRecords.filter(r => r.status === "active").length}
            </div>
            <div className="text-gray-400 text-sm">进行中</div>
          </CardContent>
        </Card>
      </div>

      {/* Records Table */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg">停机明细</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center text-gray-500 py-8">加载中...</div>
          ) : filteredRecords.length === 0 ? (
            <div className="text-center text-gray-500 py-8">暂无记录</div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-800">
                <div className="w-14">类型</div>
                <div className="flex-1 min-w-0">停机原因</div>
                <div className="w-40 text-center">开始时间</div>
                <div className="w-40 text-center">结束时间</div>
                <div className="w-20 text-center">持续时间</div>
                <div className="w-16 text-center">操作人</div>
                <div className="w-16 text-right">状态</div>
              </div>
              {filteredRecords.map(record => (
                <div key={record.id} className="flex items-center px-3 py-3 bg-gray-800/50 rounded-lg hover:bg-gray-800/70">
                  <div className="w-14">
                    <Badge className={record.stop_type === "planned" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                      {record.stop_type === "planned" ? "计划" : "异常"}
                    </Badge>
                  </div>
                  <div className="flex-1 text-gray-200 truncate">
                    {record.category_name || record.description || "-"}
                  </div>
                  <div className="w-40 text-center text-gray-400 text-sm">
                    {new Date(record.start_time).toLocaleString("zh-CN", { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </div>
                  <div className="w-40 text-center text-gray-400 text-sm">
                    {record.end_time ? new Date(record.end_time).toLocaleTimeString("zh-CN", { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : "-"}
                  </div>
                  <div className="w-20 text-center text-yellow-400 font-mono text-sm">
                    {formatDuration(record.start_time, record.end_time)}
                  </div>
                  <div className="w-16 text-center text-gray-400 text-sm">
                    {record.operator || "员工A"}
                  </div>
                  <div className="w-16 text-right text-sm">
                    {record.status === "active" ? <span className="text-orange-400">进行中</span> : <span className="text-gray-500">已恢复</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
