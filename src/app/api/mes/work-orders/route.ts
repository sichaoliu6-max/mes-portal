import { NextResponse } from "next/server";

// 统一数据存储 - 工单数据
let inMemoryWorkOrders = [
  { id: "1", order_no: "WO-20260501-001", product_name: "塑料外壳A", quantity: 1000, completed_qty: 600, workshop: "注塑车间", line: "A1线", status: "in-progress", planned_date: "2026-05-01" },
  { id: "2", order_no: "WO-20260501-002", product_name: "电源模块B", quantity: 500, completed_qty: 0, workshop: "组装车间", line: "B1线", status: "released", planned_date: "2026-05-01" },
  { id: "3", order_no: "WO-20260501-003", product_name: "包装箱C", quantity: 2000, completed_qty: 0, workshop: "包装车间", line: "C1线", status: "pending", planned_date: "2026-05-02" },
  { id: "4", order_no: "WO-20260430-001", product_name: "塑料外壳A", quantity: 800, completed_qty: 800, workshop: "注塑车间", line: "A1线", status: "completed", planned_date: "2026-04-30" },
  { id: "5", order_no: "WO-20260430-002", product_name: "控制板D", quantity: 300, completed_qty: 280, workshop: "组装车间", line: "B1线", status: "completed", planned_date: "2026-04-30" },
];

// 获取所有工单
export async function GET() {
  return NextResponse.json({ success: true, data: inMemoryWorkOrders });
}

// 新增工单
export async function POST(request: Request) {
  const body = await request.json();
  const newOrder = {
    id: String(Date.now()),
    ...body,
    completed_qty: body.completed_qty || 0,
    created_at: new Date().toISOString(),
  };
  inMemoryWorkOrders.push(newOrder);
  return NextResponse.json({ success: true, data: newOrder });
}

// 更新工单
export async function PUT(request: Request) {
  const body = await request.json();
  const { id, ...updateData } = body;
  const idx = inMemoryWorkOrders.findIndex(o => o.id === id);
  if (idx >= 0) {
    inMemoryWorkOrders[idx] = { ...inMemoryWorkOrders[idx], ...updateData };
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
}
