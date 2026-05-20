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
  Package,
  Layers,
  Hash,
  MapPin,
  Factory,
  Settings,
  Power
} from "lucide-react";

// 设备主数据类型
interface Equipment {
  id: string;
  equipment_code: string;   // 设备编码
  equipment_name: string;   // 设备名称
  location: string;         // 设备位置
  type: string;             // 设备类型: 生产设备/动力设备
  workshop: string;         // 所属车间
  status: string;          // 状态: active/inactive
  created_at?: string;
  updated_at?: string;
}

// 设备类型选项
const equipmentTypes = [
  "生产设备",
  "动力设备",
  "检测设备",
  "辅助设备",
];

// 车间选项
const workshops = [
  "注塑车间",
  "组装车间",
  "包装车间",
  "动力车间",
  "仓库",
];

// 模拟数据
const mockEquipment: Equipment[] = [
  { id: "1", equipment_code: "EQ-001", equipment_name: "注塑机A1", location: "注塑车间-A区", type: "生产设备", workshop: "注塑车间", status: "active" },
  { id: "2", equipment_code: "EQ-002", equipment_name: "注塑机A2", location: "注塑车间-A区", type: "生产设备", workshop: "注塑车间", status: "active" },
  { id: "3", equipment_code: "EQ-003", equipment_name: "空压机B1", location: "动力车间-B区", type: "动力设备", workshop: "动力车间", status: "active" },
  { id: "4", equipment_code: "EQ-004", equipment_name: "流水线A", location: "组装车间-1线", type: "生产设备", workshop: "组装车间", status: "active" },
  { id: "5", equipment_code: "EQ-005", equipment_name: "检测仪C1", location: "组装车间-质检区", type: "检测设备", workshop: "组装车间", status: "inactive" },
];

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [workshopFilter, setWorkshopFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [formData, setFormData] = useState({
    equipment_code: "",
    equipment_name: "",
    location: "",
    type: "生产设备",
    workshop: "注塑车间",
    status: "active",
  });

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/mes/equipment");
      const data = await res.json();
      if (data.data) {
        setEquipment(data.data);
      } else {
        setEquipment(mockEquipment);
      }
    } catch (e) {
      setEquipment(mockEquipment);
    }
    setLoading(false);
  };

  // 筛选
  const filteredEquipment = equipment.filter(eq => {
    const matchSearch = !search || 
      eq.equipment_code.toLowerCase().includes(search.toLowerCase()) ||
      eq.equipment_name.toLowerCase().includes(search.toLowerCase()) ||
      eq.location.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || eq.type === typeFilter;
    const matchWorkshop = workshopFilter === "all" || eq.workshop === workshopFilter;
    return matchSearch && matchType && matchWorkshop;
  });

  // 生成编码
  const generateCode = () => {
    const prefix = "EQ-";
    const num = String(equipment.length + 1).padStart(3, "0");
    return `${prefix}${num}`;
  };

  // 打开对话框
  const openDialog = (eq?: Equipment) => {
    if (eq) {
      setEditingEquipment(eq);
      setFormData({
        equipment_code: eq.equipment_code,
        equipment_name: eq.equipment_name,
        location: eq.location,
        type: eq.type,
        workshop: eq.workshop,
        status: eq.status,
      });
    } else {
      setEditingEquipment(null);
      setFormData({
        equipment_code: generateCode(),
        equipment_name: "",
        location: "",
        type: "生产设备",
        workshop: "注塑车间",
        status: "active",
      });
    }
    setIsDialogOpen(true);
  };

  // 保存
  const handleSave = () => {
    if (!formData.equipment_code || !formData.equipment_name) return;

    if (editingEquipment) {
      setEquipment(prev => prev.map(e => 
        e.id === editingEquipment.id ? { ...e, ...formData } : e
      ));
    } else {
      const newEquipment: Equipment = {
        id: String(Date.now()),
        ...formData,
        created_at: new Date().toISOString(),
      };
      setEquipment(prev => [...prev, newEquipment]);
    }
    setIsDialogOpen(false);
  };

  // 删除
  const handleDelete = (id: string) => {
    if (confirm("确定删除该设备吗？")) {
      setEquipment(prev => prev.filter(e => e.id !== id));
    }
  };

  const types = [...new Set(equipment.map(e => e.type))];
  const workshops = [...new Set(equipment.map(e => e.workshop))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Layers className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              设备主数据
            </h1>
            <p className="text-gray-500 text-sm">管理生产设备、动力设备、检测设备等信息</p>
          </div>
        </div>
        <Button onClick={() => openDialog()} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          新建设备
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-emerald-400">{equipment.length}</div>
            <div className="text-gray-500 text-sm">设备总数</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-green-400">
              {equipment.filter(e => e.status === "active").length}
            </div>
            <div className="text-gray-500 text-sm">启用状态</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-blue-400">
              {equipment.filter(e => e.type === "生产设备").length}
            </div>
            <div className="text-gray-500 text-sm">生产设备</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-orange-400">
              {equipment.filter(e => e.type === "动力设备").length}
            </div>
            <div className="text-gray-500 text-sm">动力设备</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-purple-400">{workshops.length}</div>
            <div className="text-gray-500 text-sm">所属车间</div>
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
                placeholder="搜索设备编码、名称、位置..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
            >
              <option value="all">全部类型</option>
              {types.map(t => (
                <option key={t} value={t}>{t}</option>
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
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">设备编码</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">设备名称</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">设备位置</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">设备类型</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">所属车间</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">状态</th>
                  <th className="text-right p-4 text-gray-400 text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredEquipment.map(eq => (
                  <tr key={eq.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4 text-emerald-400" />
                        <span className="font-mono text-emerald-400">{eq.equipment_code}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Factory className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">{eq.equipment_name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-400">{eq.location}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="bg-white/5">
                        {eq.type === "生产设备" && <Power className="h-3 w-3 mr-1" />}
                        {eq.type === "动力设备" && <Settings className="h-3 w-3 mr-1" />}
                        {eq.type}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <span className="text-gray-400">{eq.workshop}</span>
                    </td>
                    <td className="p-4">
                      <Badge className={eq.status === "active" ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                        {eq.status === "active" ? "启用" : "停用"}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => openDialog(eq)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredEquipment.length === 0 && (
            <div className="text-center text-gray-500 py-12">暂无数据</div>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingEquipment ? "编辑设备" : "新建设备"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>设备编码 *</Label>
                <Input
                  value={formData.equipment_code}
                  onChange={e => setFormData({...formData, equipment_code: e.target.value})}
                  placeholder="如: EQ-001"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label>设备名称 *</Label>
                <Input
                  value={formData.equipment_name}
                  onChange={e => setFormData({...formData, equipment_name: e.target.value})}
                  placeholder="如: 注塑机A1"
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>设备位置</Label>
              <Input
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
                placeholder="如: 注塑车间-A区"
                className="bg-white/5 border-white/10"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>设备类型</Label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
                >
                  {equipmentTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>所属车间</Label>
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
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <select
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
              >
                <option value="active">启用</option>
                <option value="inactive">停用</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>取消</Button>
              <Button onClick={handleSave} className="bg-emerald-600">保存</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
