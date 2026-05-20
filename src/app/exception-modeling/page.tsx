"use client";

import { useState, useEffect, Fragment } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight } from "lucide-react";

interface Category {
  id: string;
  name: string;
  description?: string;
  parent_id?: string;
  level: number;
  sort_order: number;
  created_at?: string;
}

export default function ExceptionModelingPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Category | null>(null);
  const [newItem, setNewItem] = useState({ name: "", description: "", parent_id: "", level: 1 });
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set(["1", "2", "3", "4"]));

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/mes/categories");
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (e) {
      console.error("Failed to load:", e);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  // 保存
  const handleSave = async () => {
    if (!newItem.name.trim()) return;
    try {
      const url = "/api/mes/categories";
      const method = dialogMode === "edit" ? "PUT" : "POST";
      
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingItem?.id || `${newItem.parent_id || "new"}-${Date.now()}`,
          name: newItem.name,
          description: newItem.description,
          parent_id: newItem.parent_id || null,
          level: newItem.level
        })
      });
      setIsDialogOpen(false);
      loadData();
    } catch (e) {
      console.error("Failed to save:", e);
    }
  };

  // 打开对话框
  const openDialog = (mode: "add", parentId?: string, level?: number) => {
    setDialogMode("add");
    setEditingItem(null);
    setNewItem({ name: "", description: "", parent_id: parentId || "", level: level || 1 });
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: Category) => {
    setDialogMode("edit");
    setEditingItem(item);
    setNewItem({ name: item.name, description: item.description || "", parent_id: item.parent_id || "", level: item.level });
    setIsDialogOpen(true);
  };

  // 切换展开
  const toggleExpand = (id: string) => {
    const next = new Set(expandedRows);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedRows(next);
  };

  // 按层级分组
  const level1 = categories.filter(c => c.level === 1);
  const getChildren = (parentId: string) => categories.filter(c => c.parent_id === parentId);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("zh-CN");
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">加载中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">异常建模</h1>
          <p className="text-gray-400 text-sm mt-1">异常分类3级结构：大类 → 小类 → 异常原因</p>
        </div>
        <Button onClick={() => openDialog("add")} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          新增
        </Button>
      </div>

      {/* 表格 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-gray-800/50 text-left">
              <tr>
                <th className="p-3 text-sm font-medium text-gray-400 w-8">#</th>
                <th className="p-3 text-sm font-medium text-gray-400 w-24">层级</th>
                <th className="p-3 text-sm font-medium text-gray-400">大类</th>
                <th className="p-3 text-sm font-medium text-gray-400">小类</th>
                <th className="p-3 text-sm font-medium text-gray-400">异常原因</th>
                <th className="p-3 text-sm font-medium text-gray-400">描述</th>
                <th className="p-3 text-sm font-medium text-gray-400">创建时间</th>
                <th className="p-3 text-sm font-medium text-gray-400 w-24">操作</th>
              </tr>
            </thead>
            <tbody>
              {level1.map((cat1, idx1) => {
                const children2 = getChildren(cat1.id);
                const isExpanded = expandedRows.has(cat1.id);
                
                return (
                  <Fragment key={cat1.id}>
                    {/* 一级：大类 */}
                    <tr className="border-t border-gray-800 hover:bg-gray-800/30">
                      <td className="p-3">
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => toggleExpand(cat1.id)}>
                          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </Button>
                      </td>
                      <td className="p-3"><Badge className={cat1.id === "1" ? "bg-red-500/20 text-red-400" : cat1.id === "2" ? "bg-yellow-500/20 text-yellow-400" : cat1.id === "3" ? "bg-purple-500/20 text-purple-400" : "bg-orange-500/20 text-orange-400"}>一级</Badge></td>
                      <td className={`p-3 font-medium ${cat1.id === "1" ? "text-red-400" : cat1.id === "2" ? "text-yellow-400" : cat1.id === "3" ? "text-purple-400" : "text-orange-400"}`}>{cat1.name}</td>
                      <td className="p-3 text-gray-500">-</td>
                      <td className="p-3 text-gray-500">-</td>
                      <td className="p-3 text-gray-400 text-sm">{cat1.description || "-"}</td>
                      <td className="p-3 text-gray-500 text-sm">{formatDate(cat1.created_at)}</td>
                      <td className="p-3">
                        <Button variant="ghost" size="sm" onClick={() => openEditDialog(cat1)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                    
                    {/* 二级：小类 */}
                    {isExpanded && children2.map((cat2, idx2) => {
                      const children3 = getChildren(cat2.id);
                      const colorMap: Record<string, string> = { "1": "red", "2": "yellow", "3": "purple", "4": "orange" };
                      const color = colorMap[cat1.id] || "red";
                      
                      return (
                        <Fragment key={cat2.id}>
                          <tr className="border-t border-gray-800/50 hover:bg-gray-800/30 bg-gray-800/20">
                            <td className="p-3 pl-8">
                              {children3.length > 0 ? (
                                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => toggleExpand(cat2.id)}>
                                  {expandedRows.has(cat2.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                </Button>
                              ) : <div className="w-6" />}
                            </td>
                            <td className="p-3"><Badge variant="outline" className={color === "red" ? "bg-red-500/10 text-red-400" : color === "yellow" ? "bg-yellow-500/10 text-yellow-400" : color === "purple" ? "bg-purple-500/10 text-purple-400" : "bg-orange-500/10 text-orange-400"}>二级</Badge></td>
                            <td className="p-3 text-gray-500">{cat1.name}</td>
                            <td className={`p-3 font-medium text-${color}-400`}>{cat2.name}</td>
                            <td className="p-3 text-gray-500">-</td>
                            <td className="p-3 text-gray-400 text-sm">{cat2.description || "-"}</td>
                            <td className="p-3 text-gray-500 text-sm">{formatDate(cat2.created_at)}</td>
                            <td className="p-3">
                              <Button variant="ghost" size="sm" onClick={() => openEditDialog(cat2)}>
                                <Edit2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                          
                          {/* 三级：异常原因 */}
                          {expandedRows.has(cat2.id) && children3.map((cat3, idx3) => (
                            <tr key={cat3.id} className="border-t border-gray-800/30 hover:bg-gray-800/30 bg-gray-800/10">
                              <td className="p-3 pl-12"></td>
                              <td className="p-3"><Badge variant="outline" className={color === "red" ? "bg-red-500/10 text-red-400" : color === "yellow" ? "bg-yellow-500/10 text-yellow-400" : color === "purple" ? "bg-purple-500/10 text-purple-400" : "bg-orange-500/10 text-orange-400"}>三级</Badge></td>
                              <td className="p-3 text-gray-500">{cat1.name}</td>
                              <td className="p-3 text-gray-500">{cat2.name}</td>
                              <td className={`p-3 font-medium text-${color}-400`}>{cat3.name}</td>
                              <td className="p-3 text-gray-400 text-sm">{cat3.description || "-"}</td>
                              <td className="p-3 text-gray-500 text-sm">{formatDate(cat3.created_at)}</td>
                              <td className="p-3">
                                <Button variant="ghost" size="sm" onClick={() => openEditDialog(cat3)}>
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </Fragment>
                      );
                    })}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* 对话框 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle>{dialogMode === "add" ? "新增" : "编辑"}异常分类</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {newItem.level === 1 && (
              <div className="space-y-2">
                <Label>异常大类</Label>
                <Input 
                  value={newItem.name} 
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                  placeholder="例如：设备异常"
                  className="bg-gray-800 border-gray-700"
                />
              </div>
            )}
            {newItem.level === 2 && (
              <div className="space-y-2">
                <Label>异常小类</Label>
                <Input 
                  value={newItem.name} 
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                  placeholder="例如：机械故障"
                  className="bg-gray-800 border-gray-700"
                />
              </div>
            )}
            {newItem.level === 3 && (
              <div className="space-y-2">
                <Label>异常原因</Label>
                <Input 
                  value={newItem.name} 
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                  placeholder="例如：电机损坏"
                  className="bg-gray-800 border-gray-700"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>描述说明</Label>
              <Input 
                value={newItem.description} 
                onChange={e => setNewItem({...newItem, description: e.target.value})}
                placeholder="请输入描述（可选）"
                className="bg-gray-800 border-gray-700"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>取消</Button>
              <Button onClick={handleSave} className="bg-blue-600">保存</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
