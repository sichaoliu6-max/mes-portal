"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Wrench, 
  Package, 
  CheckCircle, 
  Settings,
  Play,
  Square,
  Clock,
  Coffee,
  UtensilsCrossed,
  AlertTriangle
} from "lucide-react";

// Types
interface StopRecord {
  id?: number;
  stop_type: string;
  category_id?: string;
  category_name?: string;
  description?: string;
  start_time: string;
  end_time?: string;
  duration_seconds?: number;
  status: string;
  operator?: string;
}

interface Category {
  id: string;
  name: string;
  description?: string;
  parent_id?: string | null;
  level: number;
}

export default function AndonPage() {
  const [planned, setPlanned] = useState({ rest: false, meal: false });
  const [plannedIds, setPlannedIds] = useState<{rest?: number, meal?: number}>({});
  const [plannedTimes, setPlannedTimes] = useState<{rest?: string, meal?: string}>({});
  const [stopRecords, setStopRecords] = useState<StopRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newStopDesc, setNewStopDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"database" | "memory">("database");

  // 实时时间
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 加载分类
  const loadCategories = async () => {
    try {
      const res = await fetch("/api/mes/categories");
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
        setMode(data.mode);
      }
    } catch (e) { console.error(e); }
  };

  // 加载停机记录
  const loadRecords = async () => {
    try {
      // Get all today's records (both active and completed)
      const todayStr = new Date().toLocaleDateString("zh-CN");
      const res = await fetch("/api/mes/stops");
      if (!res.ok) {
        console.error("[Andon] API error:", res.status);
        return;
      }
      const data = await res.json();
      if (data.success) {
        // Filter by today's date on frontend - use local date for comparison
        const todayRecords = data.data.filter((r: StopRecord) => {
          const recordDate = new Date(r.start_time).toLocaleDateString("zh-CN");
          return recordDate === todayStr;
        });
        console.log("[Andon] Today's records:", todayRecords.length, "local:", todayStr);
        setStopRecords(todayRecords);
        
        // 恢复活跃状态
        const allActive = data.data.filter((r: StopRecord) => r.status === "active");
        const rest = allActive.find((r: StopRecord) => r.category_name?.includes("休"));
        const meal = allActive.find((r: StopRecord) => r.category_name?.includes("吃"));
        setPlannedIds({ rest: rest?.id, meal: meal?.id });
        setPlannedTimes({ rest: rest?.start_time, meal: meal?.start_time });
        setPlanned({ rest: !!rest, meal: !!meal });
      }
    } catch (e) { console.error("[Andon] Load error:", e); }
  };

  useEffect(() => { 
    loadCategories(); 
    loadRecords();
    // 每3秒刷新一次停机记录，实现实时更新
    const interval = setInterval(loadRecords, 3000);
    return () => clearInterval(interval);
  }, []);

  // 时钟 - 只在客户端渲染
  useEffect(() => {
    setCurrentTime(new Date());
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // 获取一级分类
  const level1Categories = categories.filter(c => c.level === 1);
  // 根据选中的一级分类获取二级分类
  const level2Categories = selectedCategory 
    ? categories.filter(c => c.level === 2 && c.parent_id === selectedCategory)
    : [];

  // 开始/结束计划停机
  const togglePlanned = async (type: "rest" | "meal") => {
    const name = type === "rest" ? "休息" : "吃饭";
    const action = planned[type] ? "结束" : "开始";
    
    if (planned[type]) {
      // 结束
      const id = plannedIds[type];
      if (id) {
        await fetch("/api/mes/stops", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, end_time: new Date().toISOString(), status: "completed" })
        });
      }
      setPlanned(prev => ({ ...prev, [type]: false }));
      setPlannedIds(prev => ({ ...prev, [type]: undefined }));
    } else {
      // 开始
      const res = await fetch("/api/mes/stops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          stop_type: "planned", 
          category_name: name, 
          start_time: new Date().toISOString(), 
          status: "active" 
        })
      });
      const data = await res.json();
      if (data.success) {
        setPlanned(prev => ({ ...prev, [type]: true }));
        setPlannedIds(prev => ({ ...prev, [type]: data.id }));
        setPlannedTimes(prev => ({ ...prev, [type]: new Date().toISOString() }));
      }
    }
    
    // 记录操作日志
    try {
      await fetch("/api/mes/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: `${action}${name}`,
          module: "andon",
          operator: "员工A",
          description: `${name}停机${action}`
        })
      });
    } catch (e) {
      console.error("Failed to create log:", e);
    }
    
    loadRecords();
  };

  // 报告异常
  const reportException = async () => {
    if (!selectedCategory) return;
    setLoading(true);
    const category = level1Categories.find(c => c.id === selectedCategory);
    const subCategory = level2Categories.find(c => c.id === selectedSubCategory);
    const categoryDisplay = subCategory ? subCategory.name : category?.name;
    await fetch("/api/mes/stops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stop_type: "unplanned",
        category_id: selectedSubCategory || selectedCategory,
        category_name: categoryDisplay,
        description: newStopDesc,
        start_time: new Date().toISOString(),
        status: "active",
        operator: "员工A"
      })
    });
    setIsAddDialogOpen(false);
    setSelectedCategory("");
    setSelectedSubCategory("");
    setNewStopDesc("");
    loadRecords();
    setLoading(false);
  };

  // 结束异常
  const endException = async (record: StopRecord) => {
    if (!record.id) return;
    await fetch("/api/mes/stops", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: record.id, end_time: new Date().toISOString(), status: "completed" })
    });
    loadRecords();
  };

  const activeRecords = stopRecords.filter(r => r.status === "active");
  const isAnyStopped = activeRecords.length > 0 || planned.rest || planned.meal;
  const hasActivePlanned = planned.rest || planned.meal;

  const formatDuration = (startTime: string) => {
    const seconds = Math.floor((Date.now() - new Date(startTime).getTime()) / 1000);
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">异常管理</h1>
          <p className="text-gray-400 text-sm mt-1">生产状态监控与异常停机管理</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/50 text-lg px-4 py-2">
            A1-注塑线
          </Badge>
          <Badge variant="outline" className={`text-sm ${mode === "database" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}`}>
            {mode === "database" ? "数据库" : "内存"}
          </Badge>
        </div>
      </div>

      {/* 生产状态 */}
      <Card className={`border-2 ${isAnyStopped ? 'border-red-500 bg-red-500/5' : 'border-green-500 bg-green-500/5'}`}>
        <CardContent className="py-6">
          <div className="flex items-center justify-center gap-8">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${isAnyStopped ? 'bg-red-500 shadow-lg shadow-red-500/50' : 'bg-green-500 shadow-lg shadow-green-500/50'}`}>
              {isAnyStopped ? <Square className="w-12 h-12 text-white" /> : <Play className="w-12 h-12 text-white" />}
            </div>
            <div>
              <div className={`text-4xl font-bold ${isAnyStopped ? 'text-red-400' : 'text-green-400'}`}>
                {isAnyStopped ? "停机中" : "生产中"}
              </div>
              <div className="text-gray-400 text-lg mt-1">
                {isAnyStopped ? `当前有 ${activeRecords.length} 个活跃停机` : "所有产线正常运行"}
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-mono font-bold text-blue-400">
                {currentTime ? currentTime.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "--:--:--"}
              </div>
              <div className="text-gray-400 text-lg">
                {currentTime ? currentTime.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" }) : "----/--/--"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 计划停机 - 统一卡片样式 */}
      <Card className={`bg-gray-900 border-gray-800 ${hasActivePlanned ? 'border-yellow-500' : ''}`}>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-400" />
            计划停机
            {hasActivePlanned && <Badge className="bg-yellow-500/20 text-yellow-400 ml-2">进行中</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {/* 休息 */}
            <div className={`p-4 rounded-lg border ${planned.rest ? 'border-green-500 bg-green-500/10' : 'border-gray-700 bg-gray-800/30'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center ${planned.rest ? 'bg-green-600' : 'bg-gray-700'}`}>
                    <Coffee className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <div className="text-lg font-medium">休息</div>
                    <div className="text-gray-400 text-sm">
                      {planned.rest && plannedTimes.rest ? `进行中: ${formatDuration(plannedTimes.rest)}` : "点击开始"}
                    </div>
                  </div>
                </div>
                <Button
                  onClick={() => togglePlanned("rest")}
                  disabled={loading}
                  className={`h-14 px-8 text-base font-medium ${planned.rest ? 'bg-gray-600 hover:bg-gray-700' : 'bg-green-600 hover:bg-green-700'}`}
                >
                  {planned.rest ? "结束" : "开始"}
                </Button>
              </div>
            </div>
            
            {/* 吃饭 */}
            <div className={`p-4 rounded-lg border ${planned.meal ? 'border-green-500 bg-green-500/10' : 'border-gray-700 bg-gray-800/30'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center ${planned.meal ? 'bg-green-600' : 'bg-gray-700'}`}>
                    <UtensilsCrossed className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <div className="text-lg font-medium">吃饭</div>
                    <div className="text-gray-400 text-sm">
                      {planned.meal && plannedTimes.meal ? `进行中: ${formatDuration(plannedTimes.meal)}` : "点击开始"}
                    </div>
                  </div>
                </div>
                <Button
                  onClick={() => togglePlanned("meal")}
                  disabled={loading}
                  className={`h-14 px-8 text-base font-medium ${planned.meal ? 'bg-gray-600 hover:bg-gray-700' : 'bg-green-600 hover:bg-green-700'}`}
                >
                  {planned.meal ? "结束" : "开始"}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 非计划停机 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            非计划停机
            {activeRecords.filter(r => r.stop_type === "unplanned").length > 0 && 
              <Badge className="bg-red-500/20 text-red-400 ml-2">{activeRecords.filter(r => r.stop_type === "unplanned").length} 异常</Badge>}
          </CardTitle>
          <Button onClick={() => setIsAddDialogOpen(true)} className="h-12 px-8 text-base font-medium bg-red-600 hover:bg-red-700">
            报告异常
          </Button>
        </CardHeader>
        <CardContent>
          {/* 活跃异常 */}
          {activeRecords.filter(r => r.stop_type === "unplanned").length > 0 && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <div className="font-medium text-red-400 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4" /> 活跃异常
              </div>
              <div className="space-y-2">
                {activeRecords.filter(r => r.stop_type === "unplanned").map(record => (
                  <div key={record.id} className="flex items-center justify-between bg-gray-800 p-3 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge className="bg-red-500/20 text-red-400 text-sm">{record.category_name}</Badge>
                      <span className="text-sm">{record.description || "-"}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-red-400 font-mono text-lg font-bold">
                        {formatDuration(record.start_time)}
                      </span>
                      <Button size="sm" variant="outline" onClick={() => endException(record)}>结束</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 快速按钮 */}
          <div className="grid grid-cols-4 gap-3">
            {level1Categories.map(cat => (
              <Button
                key={cat.id}
                variant="outline"
                className={`h-14 ${cat.id === "1" ? "bg-red-500/20 border-red-500/50 text-red-400 hover:bg-red-500/30" : cat.id === "2" ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30" : cat.id === "3" ? "bg-purple-500/20 border-purple-500/50 text-purple-400 hover:bg-purple-500/30" : "bg-orange-500/20 border-orange-500/50 text-orange-400 hover:bg-orange-500/30"}`}
                onClick={() => { setSelectedCategory(cat.id); setIsAddDialogOpen(true); }}
              >
                {cat.id === "1" && <Wrench className="w-5 h-5 mr-2" />}
                {cat.id === "2" && <Package className="w-5 h-5 mr-2" />}
                {cat.id === "3" && <CheckCircle className="w-5 h-5 mr-2" />}
                {cat.id === "4" && <Settings className="w-5 h-5 mr-2" />}
                {cat.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 停机记录 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg">停机记录</CardTitle>
        </CardHeader>
        <CardContent>
          {stopRecords.length === 0 ? (
            <div className="text-center text-gray-500 py-8">暂无记录</div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-800">
                <div className="w-14">类型</div>
                <div className="flex-1 min-w-0">停机原因</div>
                <div className="w-36 text-center">时间</div>
                <div className="w-16 text-center">操作人</div>
                <div className="w-20 text-right">状态</div>
              </div>
              {stopRecords
                .filter(r => {
                  const recordDate = new Date(r.start_time).toDateString();
                  const today = new Date().toDateString();
                  return recordDate === today;
                })
                .sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime())
                .slice(0, 10)
                .map(record => (
                <div key={record.id} className="flex items-center px-3 py-3 bg-gray-800/50 rounded-lg hover:bg-gray-800/70">
                  <div className="w-14">
                    <Badge className={record.stop_type === "planned" ? "bg-blue-500/20 text-blue-400" : "bg-red-500/20 text-red-400"}>
                      {record.stop_type === "planned" ? "计划" : "异常"}
                    </Badge>
                  </div>
                  <div className="flex-1 text-gray-200 truncate">
                    {record.category_name || record.description || "-"}
                  </div>
                  <div className="w-36 text-center text-gray-400 text-sm">
                    {new Date(record.start_time).toLocaleString("zh-CN", { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    {record.end_time && <span className="text-gray-600 ml-1">→ {new Date(record.end_time).toLocaleTimeString("zh-CN", { hour: '2-digit', minute: '2-digit' })}</span>}
                  </div>
                  <div className="w-16 text-center text-gray-400 text-sm">
                    {record.operator || "员工A"}
                  </div>
                  <div className="w-20 text-right text-sm">
                    {record.status === "active" ? <span className="text-orange-400">进行中</span> : <span className="text-gray-500">已恢复</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 报告异常对话框 */}
      <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
        setIsAddDialogOpen(open);
        if (!open) { setSelectedCategory(""); setSelectedSubCategory(""); setNewStopDesc(""); }
      }}>
        <DialogContent className="bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle>报告异常</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* 大类 */}
            <div className="space-y-2">
              <Label>异常大类</Label>
              <Select value={selectedCategory} onValueChange={(v) => { if (v) { setSelectedCategory(v); setSelectedSubCategory(""); } }}>
                <SelectTrigger className="bg-gray-800 border-gray-700">
                  <SelectValue>
                    {selectedCategory ? level1Categories.find(c => c.id === selectedCategory)?.name : "请选择异常大类"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {level1Categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* 小类 - 根据大类联动 */}
            {selectedCategory && level2Categories.length > 0 && (
              <div className="space-y-2">
                <Label>异常小类</Label>
                <Select value={selectedSubCategory} onValueChange={(v) => { if (v) setSelectedSubCategory(v); }}>
                  <SelectTrigger className="bg-gray-800 border-gray-700">
                    <SelectValue>
                      {selectedSubCategory ? level2Categories.find(c => c.id === selectedSubCategory)?.name : "请选择异常小类"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {level2Categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {/* 备注 */}
            <div className="space-y-2">
              <Label>备注说明（选填）</Label>
              <Input 
                value={newStopDesc} 
                onChange={(e) => setNewStopDesc(e.target.value)} 
                placeholder="请输入异常描述" 
                className="bg-gray-800 border-gray-700" 
              />
            </div>
            
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>取消</Button>
              <Button onClick={reportException} disabled={!selectedCategory || loading} className="bg-red-600">确认</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
