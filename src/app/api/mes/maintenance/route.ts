import { NextResponse } from "next/server";

// 设备维保数据 - 与设备主数据关联
let inMemoryMaintenance = [
  { id: "M-001", equipment_id: "1", equipment_code: "EQ-001", equipment_name: "注塑机A1", status: "running", temp: 185, pressure: 12.5, speed: 85, last_maintenance: "2026-04-20", next_maintenance: "2026-05-20" },
  { id: "M-002", equipment_id: "2", equipment_code: "EQ-002", equipment_name: "注塑机A2", status: "warning", temp: 192, pressure: 13.2, speed: 82, last_maintenance: "2026-04-18", next_maintenance: "2026-05-18" },
  { id: "M-003", equipment_id: "3", equipment_code: "EQ-003", equipment_name: "空压机B1", status: "running", temp: 25, pressure: 0, speed: 100, last_maintenance: "2026-04-22", next_maintenance: "2026-05-22" },
  { id: "M-004", equipment_id: "4", equipment_code: "EQ-004", equipment_name: "流水线A", status: "error", temp: 45, pressure: 0, speed: 0, last_maintenance: "2026-04-15", next_maintenance: "2026-05-15" },
  { id: "M-005", equipment_id: "5", equipment_code: "EQ-005", equipment_name: "检测仪C1", status: "running", temp: 30, pressure: 0, speed: 95, last_maintenance: "2026-04-25", next_maintenance: "2026-05-25" },
];

// 维保记录
let maintenanceRecords = [
  { id: "R-001", equipment_id: "1", type: "保养", description: "定期保养", operator: "张工", date: "2026-04-20", cost: 500 },
  { id: "R-002", equipment_id: "2", type: "维修", description: "更换密封圈", operator: "李工", date: "2026-04-18", cost: 200 },
  { id: "R-003", equipment_id: "4", type: "维修", description: "电机故障维修", operator: "王工", date: "2026-04-15", cost: 1500 },
];

// 获取所有设备维保状态
export async function GET() {
  return NextResponse.json({ 
    success: true, 
    data: inMemoryMaintenance,
    records: maintenanceRecords
  });
}

// 新增维保记录
export async function POST(request: Request) {
  const body = await request.json();
  const newRecord = {
    id: String(Date.now()),
    ...body,
    date: body.date || new Date().toISOString().split('T')[0],
  };
  maintenanceRecords.push(newRecord);
  return NextResponse.json({ success: true, data: newRecord });
}

// 更新设备状态
export async function PUT(request: Request) {
  const body = await request.json();
  const { id, ...updateData } = body;
  const idx = inMemoryMaintenance.findIndex(m => m.id === id);
  if (idx >= 0) {
    inMemoryMaintenance[idx] = { ...inMemoryMaintenance[idx], ...updateData };
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
}
