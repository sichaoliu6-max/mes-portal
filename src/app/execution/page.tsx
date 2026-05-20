"use client";

import { useState } from "react";
import { 
  Package, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  Clock,
  ScanLine
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const mockWorkOrders = [
  { id: "WO-2026-0424-001", product: "手机壳-A01", plan: 1000, completed: 750, status: "running" },
  { id: "WO-2026-0424-002", product: "手机壳-B02", plan: 800, completed: 0, status: "pending" },
  { id: "WO-2026-0424-003", product: "平板支架-C01", plan: 500, completed: 500, status: "completed" },
];

const defectReasons = ["材料不良", "设备异常", "工艺参数", "人为操作", "其他"];

export default function ExecutionPage() {
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [qualifiedQty, setQualifiedQty] = useState("");
  const [defectReason, setDefectReason] = useState("");
  const [productionStatus, setProductionStatus] = useState("running");

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running":
        return <Badge className="bg-green-500/20 text-green-400">运行中</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-400">待料</Badge>;
      case "completed":
        return <Badge className="bg-blue-500/20 text-blue-400">已完成</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleStartProduction = () => {
    setProductionStatus("running");
  };

  const handleCompleteProduction = (orderId: string) => {
    setSelectedOrder(orderId);
    setShowDialog(true);
  };

  const handleSubmitReport = () => {
    console.log("Submitting:", { orderId: selectedOrder, qualifiedQty, defectReason });
    setShowDialog(false);
    setQualifiedQty("");
    setDefectReason("");
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gray-900/50 border-gray-800">
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${productionStatus === "running" ? "bg-green-500/20" : "bg-yellow-500/20"}`}>
              {productionStatus === "running" ? (
                <Clock className="h-6 w-6 text-green-400" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-yellow-400" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold">当前产线状态</h3>
              <p className="text-sm text-gray-400">
                {productionStatus === "running" ? "正常运行中" : "待料/停机"}
              </p>
            </div>
          </div>
          <Button onClick={handleStartProduction} className={productionStatus === "running" ? "bg-green-600 hover:bg-green-700" : ""}>
            <Play className="h-4 w-4 mr-2" />
            开始生产
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            今日工单
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-gray-800 hover:bg-transparent">
                <TableHead className="text-gray-400">工单号</TableHead>
                <TableHead className="text-gray-400">产品规格</TableHead>
                <TableHead className="text-gray-400">计划产量</TableHead>
                <TableHead className="text-gray-400">已报工</TableHead>
                <TableHead className="text-gray-400">状态</TableHead>
                <TableHead className="text-gray-400">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockWorkOrders.map((order) => (
                <TableRow key={order.id} className="border-gray-800">
                  <TableCell className="font-mono text-blue-400">{order.id}</TableCell>
                  <TableCell>{order.product}</TableCell>
                  <TableCell>{order.plan}</TableCell>
                  <TableCell>
                    <span className={order.completed >= order.plan ? "text-green-400" : ""}>
                      {order.completed}
                    </span>
                    /{order.plan}
                  </TableCell>
                  <TableCell>{getStatusBadge(order.status)}</TableCell>
                  <TableCell>
                    {order.status !== "completed" && (
                      <Button size="sm" variant="outline" onClick={() => handleCompleteProduction(order.id)}>
                        <ScanLine className="h-3 w-3 mr-1" />
                        快速报工
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle>报工录入</DialogTitle>
            <DialogDescription className="text-gray-400">工单 {selectedOrder} 报工确认</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="qualified">合格数量</Label>
              <Input id="qualified" type="number" placeholder="请输入合格数量" value={qualifiedQty} onChange={(e) => setQualifiedQty(e.target.value)} className="bg-gray-800 border-gray-700" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="defect">不良原因（如有）</Label>
              <Select value={defectReason} onValueChange={(v) => setDefectReason(v || "")}>
                <SelectTrigger className="bg-gray-800 border-gray-700">
                  <SelectValue placeholder="选择不良原因" />
                </SelectTrigger>
                <SelectContent>
                  {defectReasons.map((reason) => (
                    <SelectItem key={reason} value={reason}>{reason}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleSubmitReport}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              确认提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
