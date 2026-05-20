import { NextResponse } from "next/server";

// 内存存储
let inMemoryEquipment = [
  { id: "1", equipment_code: "EQ-001", equipment_name: "注塑机A1", location: "注塑车间-A区", type: "生产设备", workshop: "注塑车间", status: "active" },
  { id: "2", equipment_code: "EQ-002", equipment_name: "注塑机A2", location: "注塑车间-A区", type: "生产设备", workshop: "注塑车间", status: "active" },
  { id: "3", equipment_code: "EQ-003", equipment_name: "空压机B1", location: "动力车间-B区", type: "动力设备", workshop: "动力车间", status: "active" },
  { id: "4", equipment_code: "EQ-004", equipment_name: "流水线A", location: "组装车间-1线", type: "生产设备", workshop: "组装车间", status: "active" },
  { id: "5", equipment_code: "EQ-005", equipment_name: "检测仪C1", location: "组装车间-质检区", type: "检测设备", workshop: "组装车间", status: "inactive" },
];

// 获取所有设备
export async function GET() {
  return NextResponse.json({ success: true, data: inMemoryEquipment });
}

// 新增设备
export async function POST(request: Request) {
  const body = await request.json();
  const newEquipment = {
    id: String(Date.now()),
    ...body,
    created_at: new Date().toISOString(),
  };
  inMemoryEquipment.push(newEquipment);
  return NextResponse.json({ success: true, data: newEquipment });
}

// 更新设备
export async function PUT(request: Request) {
  const body = await request.json();
  const { id, ...updateData } = body;
  const idx = inMemoryEquipment.findIndex(e => e.id === id);
  if (idx >= 0) {
    inMemoryEquipment[idx] = { ...inMemoryEquipment[idx], ...updateData };
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
}
