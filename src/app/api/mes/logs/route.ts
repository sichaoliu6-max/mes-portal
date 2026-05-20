import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: "localhost",
      port: 3306,
      user: "root",
      password: "infini_rag_flow",
      database: "mes_system",
        charset: "utf8mb4",
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return pool;
}

// 内存存储
let inMemoryLogs: any[] = [];

// 获取操作日志
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const module = searchParams.get("module");
  const limit = parseInt(searchParams.get("limit") || "50");
  
  let logs = inMemoryLogs;
  
  if (module) {
    logs = logs.filter(l => l.module === module);
  }
  
  logs = logs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, limit);
  
  return NextResponse.json({ success: true, data: logs, mode: "memory" });
}

// 创建操作日志
export async function POST(request: Request) {
  const body = await request.json();
  const { action, module, operator, description } = body;
  
  const newLog = {
    id: Date.now(),
    action,
    module: module || "andon",
    operator: operator || "员工A",
    description: description || "",
    created_at: new Date().toISOString()
  };
  
  inMemoryLogs.push(newLog);
  
  // Try to save to database
  try {
    const p = getPool();
    await p.query(
      `INSERT INTO operation_log (action, module, operator, description) VALUES (?, ?, ?, ?)`,
      [action, module || "andon", operator || "员工A", description || ""]
    );
    return NextResponse.json({ success: true, id: Date.now(), mode: "database" });
  } catch (e) {
    return NextResponse.json({ success: true, id: Date.now(), mode: "memory" });
  }
}
