import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

export async function GET() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: "localhost",
      port: 3307,
      user: "root",
      password: "13916974881",
      database: "mom_kltn_jmix",
    });

    // Query for monthly order stats (last 1 year)
    const [rows] = await connection.execute(`
      SELECT 
        DATE_FORMAT(PLAN_START, '%Y-%m') as month,
        COUNT(*) as order_count,
        SUM(PLAN_QUANTITY) as plan_qty,
        SUM(IFNULL(ACTUAL_QUANTITY, 0)) as actual_qty
      FROM production_shift_order
      WHERE PLAN_START >= DATE_SUB(NOW(), INTERVAL 1 YEAR)
        AND STATUS = 'FINISHED'
      GROUP BY DATE_FORMAT(PLAN_START, '%Y-%m')
      ORDER BY month
    `);

    // Calculate completion rate
    const data = (rows as any[]).map((row) => ({
      month: row.month,
      order_count: row.order_count || 0,
      plan_qty: row.plan_qty || 0,
      actual_qty: row.actual_qty || 0,
      completion_rate: row.plan_qty > 0 
        ? ((row.actual_qty / row.plan_qty) * 100).toFixed(1) 
        : "0.0",
    }));

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Report dashboard error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}
