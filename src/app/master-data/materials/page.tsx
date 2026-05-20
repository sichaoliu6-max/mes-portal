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
  Box,
  Hash,
  Scale,
  Tag,
  Folder
} from "lucide-react";

// 物料主数据类型
interface Material {
  id: string;
  material_code: string;    // 物料编码
  material_name: string;    // 物料名称
  specification: string;    // 规格型号
  unit: string;             // 基本单位
  category: string;         // 物料分类
  status: string;           // 状态: active/inactive
  created_at?: string;
  updated_at?: string;
}

// 默认物料分类
const defaultCategories = [
  "原材料",
  "半成品",
  "成品",
  "辅料",
  "包材",
  "工具",
  "备品备件",
];

// 默认单位
const defaultUnits = [
  "个",
  "件",
  "套",
  "kg",
  "g",
  "米",
  "卷",
  "箱",
  "托",
  "桶",
];

// 模拟数据
const mockMaterials: Material[] = [
  { id: "1", material_code: "MAT-001", material_name: "ABS塑料粒子", specification: "通用级", unit: "kg", category: "原材料", status: "active" },
  { id: "2", material_code: "MAT-002", material_name: "PP塑料粒子", specification: "食品级", unit: "kg", category: "原材料", status: "active" },
  { id: "3", material_code: "MAT-003", material_name: "塑料外壳A", specification: "120x80x40mm", unit: "个", category: "半成品", status: "active" },
  { id: "4", material_code: "MAT-004", material_name: "电源模块", specification: "5V2A", unit: "个", category: "配件", status: "active" },
  { id: "5", material_code: "MAT-005", material_name: "包装纸箱", specification: "中号", unit: "箱", category: "包材", status: "active" },
];

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [formData, setFormData] = useState({
    material_code: "",
    material_name: "",
    specification: "",
    unit: "个",
    category: "原材料",
    status: "active",
  });

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/mes/materials");
      const data = await res.json();
      if (data.data) {
        setMaterials(data.data);
      } else {
        setMaterials(mockMaterials);
      }
    } catch (e) {
      setMaterials(mockMaterials);
    }
    setLoading(false);
  };

  // 筛选
  const filteredMaterials = materials.filter(m => {
    const matchSearch = !search || 
      m.material_code.toLowerCase().includes(search.toLowerCase()) ||
      m.material_name.toLowerCase().includes(search.toLowerCase()) ||
      m.specification.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || m.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  // 生成编码
  const generateCode = () => {
    const prefix = "MAT-";
    const num = String(materials.length + 1).padStart(3, "0");
    return `${prefix}${num}`;
  };

  // 打开对话框
  const openDialog = (material?: Material) => {
    if (material) {
      setEditingMaterial(material);
      setFormData({
        material_code: material.material_code,
        material_name: material.material_name,
        specification: material.specification,
        unit: material.unit,
        category: material.category,
        status: material.status,
      });
    } else {
      setEditingMaterial(null);
      setFormData({
        material_code: generateCode(),
        material_name: "",
        specification: "",
        unit: "个",
        category: "原材料",
        status: "active",
      });
    }
    setIsDialogOpen(true);
  };

  // 保存
  const handleSave = () => {
    if (!formData.material_code || !formData.material_name) return;

    if (editingMaterial) {
      setMaterials(prev => prev.map(m => 
        m.id === editingMaterial.id ? { ...m, ...formData } : m
      ));
    } else {
      const newMaterial: Material = {
        id: String(Date.now()),
        ...formData,
        created_at: new Date().toISOString(),
      };
      setMaterials(prev => [...prev, newMaterial]);
    }
    setIsDialogOpen(false);
  };

  // 删除
  const handleDelete = (id: string) => {
    if (confirm("确定删除该物料吗？")) {
      setMaterials(prev => prev.filter(m => m.id !== id));
    }
  };

  const categories = [...new Set(materials.map(m => m.category))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Box className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              物料主数据
            </h1>
            <p className="text-gray-500 text-sm">管理产品原材料、半成品、成品等信息</p>
          </div>
        </div>
        <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          新建物料
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-blue-400">{materials.length}</div>
            <div className="text-gray-500 text-sm">物料总数</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-green-400">
              {materials.filter(m => m.status === "active").length}
            </div>
            <div className="text-gray-500 text-sm">启用状态</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-purple-400">
              {categories.length}
            </div>
            <div className="text-gray-500 text-sm">物料分类</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-orange-400">
              {new Set(materials.map(m => m.unit)).size}
            </div>
            <div className="text-gray-500 text-sm">计量单位</div>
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
                placeholder="搜索物料编码、名称、规格..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
            >
              <option value="all">全部分类</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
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
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">物料编码</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">物料名称</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">规格型号</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">基本单位</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">物料分类</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">状态</th>
                  <th className="text-right p-4 text-gray-400 text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaterials.map(material => (
                  <tr key={material.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4 text-blue-400" />
                        <span className="font-mono text-blue-400">{material.material_code}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">{material.material_name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-400">{material.specification || "-"}</td>
                    <td className="p-4">
                      <Badge variant="outline" className="bg-white/5">{material.unit}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Folder className="h-4 w-4 text-gray-500" />
                        <span>{material.category}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge className={material.status === "active" ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                        {material.status === "active" ? "启用" : "停用"}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => openDialog(material)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredMaterials.length === 0 && (
            <div className="text-center text-gray-500 py-12">暂无数据</div>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingMaterial ? "编辑物料" : "新建物料"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>物料编码 *</Label>
                <Input
                  value={formData.material_code}
                  onChange={e => setFormData({...formData, material_code: e.target.value})}
                  placeholder="如: MAT-001"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label>物料名称 *</Label>
                <Input
                  value={formData.material_name}
                  onChange={e => setFormData({...formData, material_name: e.target.value})}
                  placeholder="如: ABS塑料粒子"
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>规格型号</Label>
              <Input
                value={formData.specification}
                onChange={e => setFormData({...formData, specification: e.target.value})}
                placeholder="如: 通用级"
                className="bg-white/5 border-white/10"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>基本单位</Label>
                <select
                  value={formData.unit}
                  onChange={e => setFormData({...formData, unit: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
                >
                  {defaultUnits.map(unit => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>物料分类</Label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300"
                >
                  {defaultCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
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
              <Button onClick={handleSave} className="bg-blue-600">保存</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
