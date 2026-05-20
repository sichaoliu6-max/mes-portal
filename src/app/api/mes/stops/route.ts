import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

// 内存存储
let inMemoryStops: any[] = [];
let pool: mysql.Pool | null = null;
let poolError = false;

async function getPool() {
  if (poolError) {
    return null; // Skip retry if previous attempt failed
  }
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
      await pool.query("SELECT 1");
      console.log("✅ MySQL pool created successfully");
    } catch (err: any) {
      console.log("❌ MySQL pool failed:", err.message);
      poolError = true;
      pool = null;
      return null;
    }
  }
  return pool;
}

function isInMemoryMode() {
  return poolError || pool === null;
}

// 获取停机记录
export async function GET(request: Request) {
  const p = await getPool();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const date = searchParams.get("date");

  if (isInMemoryMode() || !p) {
    let data = [...inMemoryStops];
    if (status) data = data.filter(s => s.status === status);
    if (date) data = data.filter(s => s.start_time?.startsWith(date));
    return NextResponse.json({ success: true, data, mode: "memory" });
  }

  try {
    const p = await getPool();
    if (!p) {
      let data = [...inMemoryStops];
      if (status) data = data.filter(s => s.status === status);
      return NextResponse.json({ success: true, data, mode: "memory" });
    }
    let query = "SELECT * FROM stop_record WHERE 1=1";
    const params: any[] = [];
    // Remove date filter to get all records - frontend filters by date
    // if (date) { query += " AND DATE(start_time) = ?"; params.push(date); }
    if (status) { query += " AND status = ?"; params.push(status); }
    query += " ORDER BY start_time DESC";
    const [rows] = await p.query(query, params);
    return NextResponse.json({ success: true, data: rows, mode: "database" });
  } catch (err: any) {
    console.log("GET query error:", err.message);
    let data = [...inMemoryStops];
    if (status) data = data.filter(s => s.status === status);
    return NextResponse.json({ success: true, data, mode: "memory" });
  }
}

// 新增停机记录
export async function POST(request: Request) {
  const p = await getPool();
  const body = await request.json();
  const { stop_type, category_id, category_name, description, start_time, end_time, status, operator } = body;
  
  const startTime = new Date(start_time).toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '');
  const endTime = end_time ? new Date(end_time).toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '') : null;
  const duration = end_time ? Math.floor((new Date(end_time).getTime() - new Date(start_time).getTime()) / 1000) : 0;
  const id = Date.now();

  if (isInMemoryMode() || !p) {
    inMemoryStops.push({
      id, stop_type, category_id, category_name, description, 
      start_time, end_time, duration_seconds: duration, 
      status: status || "active", operator: operator || "system"
    });
    return NextResponse.json({ success: true, id, mode: "memory" });
  }

  try {
    const p = await getPool();
    if (!p) {
      inMemoryStops.push({
        id, stop_type, category_id, category_name, description, 
        start_time, end_time, duration_seconds: duration, 
        status: status || "active", operator: operator || "system"
      });
      return NextResponse.json({ success: true, id, mode: "memory" });
    }
    const [result] = await p.query(
      `INSERT INTO stop_record (stop_type, category_id, category_name, description, start_time, end_time, duration_seconds, status, operator) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [stop_type, category_id, category_name, description, startTime, endTime, duration, status || "active", operator || "system"]
    );
    return NextResponse.json({ success: true, id: (result as any).insertId, mode: "database" });
  } catch (err: any) {
    console.log("POST insert error:", err.message);
    inMemoryStops.push({
      id, stop_type, category_id, category_name, description, 
      start_time, end_time, duration_seconds: duration, 
      status: status || "active", operator: operator || "system"
    });
    return NextResponse.json({ success: true, id, mode: "memory" });
  }
}

// 更新停机记录（结束停机）
export async function PUT(request: Request) {
  const p = await getPool();
  const body = await request.json();
  const { id, end_time, status } = body;

  if (isInMemoryMode() || !p) {
    const idx = inMemoryStops.findIndex(s => s.id === id);
    if (idx >= 0) {
      inMemoryStops[idx].end_time = end_time;
      inMemoryStops[idx].status = status;
      inMemoryStops[idx].duration_seconds = Math.floor((new Date(end_time).getTime() - new Date(inMemoryStops[idx].start_time).getTime()) / 1000);
    }
    return NextResponse.json({ success: true, mode: "memory" });
  }

  try {
    const p = await getPool();
    if (!p) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 500 });
    }
    const endTime = new Date(end_time).toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '');
    const [rows] = await p.query("SELECT start_time FROM stop_record WHERE id = ?", [id]);
    const records = rows as any[];
    if (records.length === 0) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    
    const duration = Math.floor((new Date(end_time).getTime() - new Date(records[0].start_time).getTime()) / 1000);
    await p.query(`UPDATE stop_record SET end_time = ?, duration_seconds = ?, status = ? WHERE id = ?`, [endTime, duration, status, id]);
    return NextResponse.json({ success: true, mode: "database" });
  } catch (err: any) {
    console.log("PUT update error:", err.message);
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}
