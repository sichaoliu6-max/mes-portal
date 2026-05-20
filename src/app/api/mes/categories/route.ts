import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

// 内存存储（WSL外部访问时使用）
let inMemoryCategories = [
  { id: "1", name: "设备异常", description: "设备相关异常", parent_id: null, level: 1, sort_order: 1 },
  { id: "1-1", name: "机械故障", description: "机械设备故障", parent_id: "1", level: 2, sort_order: 1 },
  { id: "1-1-1", name: "电机损坏", description: "电机烧毁或无法启动", parent_id: "1-1", level: 3, sort_order: 1 },
  { id: "1-1-2", name: "皮带断裂", description: "传动皮带断裂或打滑", parent_id: "1-1", level: 3, sort_order: 2 },
  { id: "1-1-3", name: "轴承损坏", description: "轴承磨损或破裂", parent_id: "1-1", level: 3, sort_order: 3 },
  { id: "1-2", name: "电气故障", description: "电气设备故障", parent_id: "1", level: 2, sort_order: 2 },
  { id: "1-2-1", name: "传感器故障", description: "传感器无信号或异常", parent_id: "1-2", level: 3, sort_order: 1 },
  { id: "1-2-2", name: "PLC故障", description: "PLC程序异常或死机", parent_id: "1-2", level: 3, sort_order: 2 },
  { id: "1-2-3", name: "线路老化", description: "线路接触不良或破损", parent_id: "1-2", level: 3, sort_order: 3 },
  { id: "2", name: "物料异常", description: "物料相关异常", parent_id: null, level: 1, sort_order: 2 },
  { id: "2-1", name: "原料短缺", description: "原材料不足", parent_id: "2", level: 2, sort_order: 1 },
  { id: "2-1-1", name: "原料耗尽", description: "原材料用完", parent_id: "2-1", level: 3, sort_order: 1 },
  { id: "2-1-2", name: "配送延迟", description: "原料配送不及时", parent_id: "2-1", level: 3, sort_order: 2 },
  { id: "2-2", name: "物料质量", description: "物料质量问题", parent_id: "2", level: 2, sort_order: 2 },
  { id: "2-2-1", name: "来料不良", description: "原料规格不符", parent_id: "2-2", level: 3, sort_order: 1 },
  { id: "2-2-2", name: "物料污染", description: "物料被污染", parent_id: "2-2", level: 3, sort_order: 2 },
  { id: "3", name: "质量异常", description: "产品质量异常", parent_id: null, level: 1, sort_order: 3 },
  { id: "3-1", name: "外观缺陷", description: "产品外观问题", parent_id: "3", level: 2, sort_order: 1 },
  { id: "3-1-1", name: "划痕", description: "产品表面有划痕", parent_id: "3-1", level: 3, sort_order: 1 },
  { id: "3-1-2", name: "变形", description: "产品形状变形", parent_id: "3-1", level: 3, sort_order: 2 },
  { id: "3-1-3", name: "色差", description: "颜色与标准不符", parent_id: "3-1", level: 3, sort_order: 3 },
  { id: "3-2", name: "性能缺陷", description: "产品性能问题", parent_id: "3", level: 2, sort_order: 2 },
  { id: "3-2-1", name: "功能异常", description: "产品功能不达标", parent_id: "3-2", level: 3, sort_order: 1 },
  { id: "3-2-2", name: "尺寸偏差", description: "尺寸超出公差范围", parent_id: "3-2", level: 3, sort_order: 2 },
  { id: "4", name: "工艺异常", description: "生产工艺异常", parent_id: null, level: 1, sort_order: 4 },
  { id: "4-1", name: "参数异常", description: "工艺参数异常", parent_id: "4", level: 2, sort_order: 1 },
  { id: "4-1-1", name: "温度异常", description: "温度超出设定范围", parent_id: "4-1", level: 3, sort_order: 1 },
  { id: "4-1-2", name: "压力异常", description: "压力超出设定范围", parent_id: "4-1", level: 3, sort_order: 2 },
  { id: "4-1-3", name: "速度异常", description: "生产速度异常", parent_id: "4-1", level: 3, sort_order: 3 },
  { id: "4-2", name: "工序异常", description: "工序操作异常", parent_id: "4", level: 2, sort_order: 2 },
  { id: "4-2-1", name: "工序遗漏", description: "未按工艺流程操作", parent_id: "4-2", level: 3, sort_order: 1 },
  { id: "4-2-2", name: "工序错误", description: "工序顺序错误", parent_id: "4-2", level: 3, sort_order: 2 },
];

let inMemoryMode = false;
let pool: mysql.Pool | null = null;

async function getPool() {
  if (!pool) {
    try {
      pool = mysql.createPool({
        host: "localhost",
        port: 3306,
        user: "root",
        password: "infini_rag_flow",
        database: "mes_system",
        charset: "utf8mb4",
        waitForConnections: true,
        connectionLimit: 5,
      });
      // Test connection
      await pool.query("SELECT 1");
      console.log("✅ MySQL connected");
    } catch (error) {
      console.log("⚠️ MySQL not accessible, using in-memory storage");
      inMemoryMode = true;
      pool = null;
    }
  }
  return pool;
}

// 获取所有异常分类
export async function GET() {
  const p = await getPool();
  
  if (inMemoryMode || !p) {
    return NextResponse.json({ 
      success: true, 
      data: inMemoryCategories,
      mode: "memory" 
    });
  }

  try {
    const [rows] = await p.query(`
      SELECT id, name, description, parent_id, level, sort_order
      FROM exception_category
      ORDER BY level, sort_order, id
    `);
    return NextResponse.json({ success: true, data: rows, mode: "database" });
  } catch (error: any) {
    console.error("DB Error, falling back to memory:", error.message);
    return NextResponse.json({ 
      success: true, 
      data: inMemoryCategories,
      mode: "memory" 
    });
  }
}

// 新增/更新分类
export async function POST(request: Request) {
  const p = await getPool();
  const body = await request.json();
  const { id, name, description, parent_id, level } = body;

  if (inMemoryMode || !p) {
    // 内存模式
    const existing = inMemoryCategories.findIndex(c => c.id === id);
    if (existing >= 0) {
      inMemoryCategories[existing] = { ...inMemoryCategories[existing], name, description };
    } else {
      inMemoryCategories.push({ id, name, description, parent_id: parent_id || null, level: level || 1, sort_order: 999 });
    }
    return NextResponse.json({ success: true, mode: "memory" });
  }

  try {
    if (parent_id) {
      await p.query(
        `UPDATE exception_category SET name = ?, description = ? WHERE id = ?`,
        [name, description, id]
      );
    } else {
      await p.query(
        `INSERT INTO exception_category (id, name, description, parent_id, level) VALUES (?, ?, ?, ?, ?)`,
        [id, name, description, null, level]
      );
    }
    return NextResponse.json({ success: true, mode: "database" });
  } catch (error: any) {
    // Fallback to memory
    const existing = inMemoryCategories.findIndex(c => c.id === id);
    if (existing >= 0) {
      inMemoryCategories[existing] = { ...inMemoryCategories[existing], name, description };
    } else {
      inMemoryCategories.push({ id, name, description, parent_id: parent_id || null, level: level || 1, sort_order: 999 });
    }
    return NextResponse.json({ success: true, mode: "memory" });
  }
}

// 更新分类
export async function PUT(request: Request) {
  const p = await getPool();
  const body = await request.json();
  const { id, name, description } = body;

  if (inMemoryMode || !p) {
    const idx = inMemoryCategories.findIndex(c => c.id === id);
    if (idx >= 0) {
      inMemoryCategories[idx] = { ...inMemoryCategories[idx], name, description };
    }
    return NextResponse.json({ success: true, mode: "memory" });
  }

  try {
    await p.query(
      `UPDATE exception_category SET name = ?, description = ? WHERE id = ?`,
      [name, description, id]
    );
    return NextResponse.json({ success: true, mode: "database" });
  } catch (error: any) {
    const idx = inMemoryCategories.findIndex(c => c.id === id);
    if (idx >= 0) {
      inMemoryCategories[idx] = { ...inMemoryCategories[idx], name, description };
    }
    return NextResponse.json({ success: true, mode: "memory" });
  }
}
