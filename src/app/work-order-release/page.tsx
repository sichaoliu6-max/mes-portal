"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Plus, 
  Edit2, 
  Search, 
  Send,
  Package,
  ClipboardList,
  User,
  Calendar,
  Factory
} from "lucide-react";

// 工单类型
interface WorkOrder {
  id: string;
  order_no: string;        // 工单编号
  product_name: string;   // 产品名称
  quantity: number;       // 计划数量
  completed_qty: number; // 已完成数量
  workshop: string;       // 生产车间
  line: string;           // 生产线
  status: string;         // 状态: pending/released/in-progress/completed
  planned_date: string;    // 计划日期
  created_at?: string;
}

// 模拟数据
const mockOrders: WorkOrder[] = [
  { id: "1", order_no: "WO-20260501-001", product_name: "塑料外壳A", quantity: 1000, completed_qty: 600, workshop: "注塑车间", line: "A1线", status: "in-progress", planned_date: "2026-05-01" },
  { id: "2", order_no: "WO-20260501-002", product_name: "电源模块B", quantity: 500, completed_qty: 0, workshop: "组装车间", line: "B1线", status: "released", planned_date: "2026-05-01" },
  { id: "3", order_no: "WO-20260501-003", product_name: "包装箱C", quantity: 2000, completed_qty: 0, workshop: "包装车间", line: "C1线", status: "pending", planned_date: "2026-05-02" },
  { id: "4", order_no: "WO-20260430-001", product_name: "塑料外壳A", quantity: 800, completed_qty: 800, workshop: "注塑车间", line: "A1线", status: "completed", planned_date: "2026-04-30" },
  { id: "5", order_no: "WO-20260430-002", product_name: "控制板D", quantity: 300, completed_qty: 280, workshop: "组装车间", line: "B1线", status: "completed", planned_date: "2026-04-30" },
];

// 状态选项
const statusOptions = [
  { value: "pending", label: "待下发", color: "bg-gray-500/20 text-gray-400" },
  { value: "released", label: "已下发", color: "bg-blue-500/20 text-blue-400" },
  { value: "in-progress", label: "进行中", color: "bg-yellow-500/20 text-yellow-400" },
  { value: "completed", label: "已完成", color: "bg-green-500/20 text-green-400" },
];

// 车间选项
const workshops = ["注塑车间", "组装车间", "包装车间", "动力车间"];
const lines = ["A1线", "A2线", "B1线", "B2线", "C1线"];

export default function WorkOrderReleasePage() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [workshopFilter, setWorkshopFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<WorkOrder | null>(null);
  const [formData, setFormData] = useState({
    order_no: "",
    product_name: "",
    quantity: 0,
    workshop: "注塑车间",
    line: "A1线",
    planned_date: new Date().toISOString().split('T')[0],
    status: "pending",
  });

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/mes/work-orders");
      const data = await res.json();
      if (data.data) {
        setOrders(data.data);
      } else {
        setOrders(mockOrders);
      }
    } catch (e) {
      setOrders(mockOrders);
    }
    setLoading(false);
  };

  // 筛选
  const filteredOrders = orders.filter(o => {
    const matchSearch = !search || 
      o.order_no.toLowerCase().includes(search.toLowerCase()) ||
      o.product_name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const matchWorkshop = workshopFilter === "all" || o.workshop === workshopFilter;
    return matchSearch && matchStatus && matchWorkshop;
  });

  // 生成工单编号
  const generateOrderNo = () => {
    const date = new Date().toISOString().split('T')[0].replace(/-/g, "");
    const num = String(orders.filter(o => o.order_no.includes(date)).length + 1).padStart(3, "0");
    return `WO-${date}-${num}`;
  };

  // 打开对话框
  const openDialog = (order?: WorkOrder) => {
    if (order) {
      setEditingOrder(order);
      setFormData({
        order_no: order.order_no,
        product_name: order.product_name,
        quantity: order.quantity,
        workshop: order.workshop,
        line: order.line,
        planned_date: order.planned_date,
        status: order.status,
      });
    } else {
      setEditingOrder(null);
      setFormData({
        order_no: generateOrderNo(),
        product_name: "",
        quantity: 0,
        workshop: "注塑车间",
        line: "A1线",
        planned_date: new Date().toISOString().split('T')[0],
        status: "pending",
      });
    }
    setIsDialogOpen(true);
  };

  // 保存
  const handleSave = () => {
    if (!formData.order_no || !formData.product_name || formData.quantity <= 0) return;

    if (editingOrder) {
      setOrders(prev => prev.map(o => 
        o.id === editingOrder.id ? { ...o, ...formData, completed_qty: editingOrder.completed_qty } : o
      ));
    } else {
      const newOrder: WorkOrder = {
        id: String(Date.now()),
        ...formData,
        completed_qty: 0,
        created_at: new Date().toISOString(),
      };
      setOrders(prev => [...prev, newOrder]);
    }
    setIsDialogOpen(false);
  };

  // 下发工单
  const handleRelease = (id: string) => {
    setOrders(prev => prev.map(o => 
      o.id === id ? { ...o, status: "released" } : o
    ));
  };

  const getStatusBadge = (status: string) => {
    const opt = statusOptions.find(s => s.value === status);
    return <Badge className={opt?.color}>{opt?.label}</Badge>;
  };

  // 统计
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    released: orders.filter(o => o.status === "released").length,
    inProgress: orders.filter(o => o.status === "in-progress").length,
    completed: orders.filter(o => o.status === "completed").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Send className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              工单下发
            </h1>
            <p className="text-gray-500 text-sm">创建、编辑、下发生产工单</p>
          </div>
        </div>
        <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          新建工单
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-gray-300">{stats.total}</div>
            <div className="text-gray-500 text-sm">工单总数</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-gray-400">{stats.pending}</div>
            <div className="text-gray-500 text-sm">待下发</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-blue-400">{stats.released}</div>
            <div className="text-gray-500 text-sm">已下发</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-yellow-400">{stats.inProgress}</div>
            <div className="text-gray-500 text-sm">进行中</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-green-400">{stats.completed}</div>
            <div className="text-gray-500 text-sm">已完成</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white/5 border-white/10">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                placeholder="搜索工单编号、产品名称..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
            >
              <option value="all">全部状态</option>
              {statusOptions.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <select
              value={workshopFilter}
              onChange={e => setWorkshopFilter(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
            >
              <option value="all">全部车间</option>
              {workshops.map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="bg-white/5 border-white/10">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">工单编号</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">产品名称</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">计划数量</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">已完成</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">车间/产线</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">计划日期</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">状态</th>
                  <th className="text-right p-4 text-gray-400 text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <ClipboardList className="h-4 w-4 text-blue-400" />
                        <span className="font-mono text-blue-400">{order.order_no}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">{order.product_name}</span>
                      </div>
                    </td>
                    <td className="p-4">{order.quantity}</td>
                    <td className="p-4">
                      <span className="text-green-400">{order.completed_qty}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Factory className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-400">{order.workshop} {order.line}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-400">{order.planned_date}</span>
                      </div>
                    </td>
                    <td className="p-4">{getStatusBadge(order.status)}</td>
                    <td className="p-4 text-right space-x-2">
                      {order.status === "pending" && (
                        <Button 
                          size="sm" 
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleRelease(order.id)}
                        >
                          <Send className="h-3 w-3 mr-1" />
                          下发
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => openDialog(order)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredOrders.length === 0 && (
            <div className="text-center text-gray-500 py-12">暂无数据</div>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingOrder ? "编辑工单" : "新建工单"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>工单编号 *</Label>
                <Input
                  value={formData.order_no}
                  onChange={e => setFormData({...formData, order_no: e.target.value})}
                  placeholder="如: WO-20260501-001"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label>产品名称 *</Label>
                <Input
                  value={formData.product_name}
                  onChange={e => setFormData({...formData, product_name: e.target.value})}
                  placeholder="如: 塑料外壳A"
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>计划数量 *</Label>
              <Input
                type="number"
                value={formData.quantity}
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                className="bg-white/5 border-white/10"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>生产车间</Label>
                <select
                  value={formData.workshop}
                  onChange={e => setFormData({...formData, workshop: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
                >
                  {workshops.map(w => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>生产线</Label>
                <select
                  value={formData.line}
                  onChange={e => setFormData({...formData, line: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
                >
                  {lines.map(l => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>计划日期</Label>
              <Input
                type="date"
                value={formData.planned_date}
                onChange={e => setFormData({...formData, planned_date: e.target.value})}
                className="bg-white/5 border-white/10"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>取消</Button>
              <Button onClick={handleSave} className="bg-blue-600">保存</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
