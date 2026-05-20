import { NextResponse } from "next/server";

// 内存存储
let inMemoryMaterials = [
  { id: "1", material_code: "MAT-001", material_name: "ABS塑料粒子", specification: "通用级", unit: "kg", category: "原材料", status: "active" },
  { id: "2", material_code: "MAT-002", material_name: "PP塑料粒子", specification: "食品级", unit: "kg", category: "原材料", status: "active" },
  { id: "3", material_code: "MAT-003", material_name: "塑料外壳A", specification: "120x80x40mm", unit: "个", category: "半成品", status: "active" },
  { id: "4", material_code: "MAT-004", material_name: "电源模块", specification: "5V2A", unit: "个", category: "配件", status: "active" },
  { id: "5", material_code: "MAT-005", material_name: "包装纸箱", specification: "中号", unit: "箱", category: "包材", status: "active" },
];

// 获取所有物料
export async function GET() {
  return NextResponse.json({ success: true, data: inMemoryMaterials });
}

// 新增物料
export async function POST(request: Request) {
  const body = await request.json();
  const newMaterial = {
    id: String(Date.now()),
    ...body,
    created_at: new Date().toISOString(),
  };
  inMemoryMaterials.push(newMaterial);
  return NextResponse.json({ success: true, data: newMaterial });
}

// 更新物料
export async function PUT(request: Request) {
  const body = await request.json();
  const { id, ...updateData } = body;
  const idx = inMemoryMaterials.findIndex(m => m.id === id);
  if (idx >= 0) {
    inMemoryMaterials[idx] = { ...inMemoryMaterials[idx], ...updateData };
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
}
