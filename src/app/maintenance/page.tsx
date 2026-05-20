"use client";

import { useState } from "react";
import { Wrench, AlertCircle, Thermometer, Activity, Zap, Hammer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const mockDevices = [
  { id: "DEV-001", name: "注塑机-01", status: "running", temp: 185, pressure: 12.5, speed: 85, lastMaintenance: "2026-04-20" },
  { id: "DEV-002", name: "注塑机-02", status: "warning", temp: 192, pressure: 13.2, speed: 82, lastMaintenance: "2026-04-18" },
  { id: "DEV-003", name: "冷却机-01", status: "running", temp: 25, pressure: 0, speed: 100, lastMaintenance: "2026-04-22" },
  { id: "DEV-004", name: "机械手-01", status: "error", temp: 45, pressure: 0, speed: 0, lastMaintenance: "2026-04-15" },
];

export default function MaintenancePage() {
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [showRepairDialog, setShowRepairDialog] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running": return <Activity className="h-4 w-4 text-green-400" />;
      case "warning": return <AlertCircle className="h-4 w-4 text-yellow-400" />;
      case "error": return <AlertCircle className="h-4 w-4 text-red-400" />;
      default: return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running": return <Badge className="bg-green-500/20 text-green-400">运行正常</Badge>;
      case "warning": return <Badge className="bg-yellow-500/20 text-yellow-400">需关注</Badge>;
      case "error": return <Badge className="bg-red-500/20 text-red-400">故障</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleRepair = (deviceId: string) => {
    setSelectedDevice(deviceId);
    setShowRepairDialog(true);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            设备监控总览
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-400">3</div>
              <div className="text-sm text-gray-400">运行中</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-yellow-400">1</div>
              <div className="text-sm text-gray-400">需关注</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-400">1</div>
              <div className="text-sm text-gray-400">故障</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-400">5</div>
              <div className="text-sm text-gray-400">设备总数</div>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="border-gray-800 hover:bg-transparent">
                <TableHead className="text-gray-400">设备编号</TableHead>
                <TableHead className="text-gray-400">设备名称</TableHead>
                <TableHead className="text-gray-400">状态</TableHead>
                <TableHead className="text-gray-400"><Thermometer className="h-4 w-4 inline mr-1" />温度(°C)</TableHead>
                <TableHead className="text-gray-400"><Zap className="h-4 w-4 inline mr-1" />压力(MPa)</TableHead>
                <TableHead className="text-gray-400">转速(%)</TableHead>
                <TableHead className="text-gray-400">最后维保</TableHead>
                <TableHead className="text-gray-400">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockDevices.map((device) => (
                <TableRow key={device.id} className="border-gray-800">
                  <TableCell className="font-mono text-blue-400">{device.id}</TableCell>
                  <TableCell className="flex items-center gap-2">
                    {getStatusIcon(device.status)}
                    {device.name}
                  </TableCell>
                  <TableCell>{getStatusBadge(device.status)}</TableCell>
                  <TableCell className={device.temp > 190 ? "text-red-400" : ""}>{device.temp}</TableCell>
                  <TableCell className={device.pressure > 13 ? "text-yellow-400" : ""}>{device.pressure}</TableCell>
                  <TableCell>{device.speed}</TableCell>
                  <TableCell className="text-gray-400">{device.lastMaintenance}</TableCell>
                  <TableCell>
                    {device.status !== "running" && (
                      <Button size="sm" variant="outline" onClick={() => handleRepair(device.id)}>
                        <Hammer className="h-3 w-3 mr-1" />
                        一键报修
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showRepairDialog} onOpenChange={setShowRepairDialog}>
        <DialogContent className="bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle>设备报修</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>确定要报修设备 <span className="text-blue-400 font-mono">{selectedDevice}</span> 吗？</p>
            <p className="text-sm text-gray-400 mt-2">维修人员将立即收到通知</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRepairDialog(false)}>取消</Button>
            <Button className="bg-red-600 hover:bg-red-700">确认报修</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
