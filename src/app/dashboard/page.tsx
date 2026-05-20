"use client";

import { LayoutDashboard, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const SUPERSET_URL = "http://localhost:8088";

export default function DashboardPage() {
  return (
    <div className="space-y-6 h-[calc(100vh-120px)]">
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5" />
                集成看板
              </CardTitle>
              <CardDescription className="text-gray-400">
                嵌入 Apache Superset 报表
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => window.open(SUPERSET_URL, "_blank")}>
              <ExternalLink className="h-4 w-4 mr-2" />
              打开 Superset
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="h-full">
        <iframe
          src={`${SUPERSET_URL}/superset/dashboard/1/?standalone=true`}
          className="w-full h-full rounded-lg border border-gray-800 bg-gray-900"
          title="Superset Dashboard"
        />
      </div>
    </div>
  );
}
