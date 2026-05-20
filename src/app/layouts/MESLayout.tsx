"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Factory, 
  Wrench, 
  LayoutDashboard, 
  Menu, 
  User, 
  Package,
  Settings,
  AlertTriangle,
  Lamp,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Database,
  Box,
  Layers,
  ClipboardCheck,
  Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// 生产管理子菜单
const productionSubItems = [
  { href: "/execution", label: "工单执行", icon: Package },
  { href: "/work-order-release", label: "工单下发", icon: Send },
];

// 设备管理子菜单
const equipmentSubItems = [
  { href: "/maintenance", label: "设备维保", icon: Wrench },
  { href: "/master-data/equipment", label: "设备主数据", icon: Layers },
];

const andonSubItems = [
  { href: "/exception-modeling", label: "建模管理", icon: AlertTriangle },
  { href: "/andon", label: "页面显示", icon: Lamp },
  { href: "/stop-records", label: "停机记录", icon: ClipboardList },
];

const masterDataSubItems = [
  { href: "/master-data/materials", label: "物料主数据", icon: Box },
];

// 报表看板子菜单
const reportSubItems = [
  { href: "/dashboard", label: "集成看板", icon: LayoutDashboard },
  { href: "/report-dashboard", label: "计划完成情况", icon: ClipboardCheck },
];

export default function MESLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [operator] = useState({ name: "张工", line: "A1-注塑线" });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 text-gray-100">
      {/* Top Header - 现代化设计 */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md sticky top-0 z-50 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between px-8 py-4">
          {/* Logo区域 */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Factory className="h-6 w-6 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Kera MES
              </span>
              <p className="text-xs text-gray-500 -mt-0.5">智能制造执行系统</p>
            </div>
          </div>
          
          {/* 右侧信息 */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400">系统运行中</span>
            </div>
            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30 px-3 py-1">
              {operator.line}
            </Badge>
            <div className="flex items-center gap-2 pl-3 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center">
                <User className="h-4 w-4 text-gray-300" />
              </div>
              <span className="text-sm font-medium">{operator.name}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - 现代化侧边栏 */}
        <aside className="w-60 border-r border-white/10 bg-white/5 min-h-[calc(100vh-81px)] backdrop-blur-sm">
          <nav className="p-4 space-y-2">
            {/* 生产管理 - 折叠菜单 */}
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">生产管理</div>
            <ProductionMenu subItems={productionSubItems} pathname={pathname} />
            
            {/* 分隔线 */}
            <div className="my-4 border-t border-white/10"></div>
            
            {/* 设备管理 - 折叠菜单 */}
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">设备管理</div>
            <EquipmentMenu subItems={equipmentSubItems} pathname={pathname} />
            
            {/* 分隔线 */}
            <div className="my-4 border-t border-white/10"></div>
            
            {/* 安灯管理 - 折叠菜单 */}
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">安灯管理</div>
            <AndonMenu subItems={andonSubItems} pathname={pathname} />
            
            {/* 主数据 - 折叠菜单 */}
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider mt-4">主数据</div>
            <MasterDataMenu subItems={masterDataSubItems} pathname={pathname} />
            
            <div className="my-4 border-t border-white/10"></div>
            
            {/* 报表看板 - 折叠菜单 */}
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">报表看板</div>
            <ReportMenu subItems={reportSubItems} pathname={pathname} />
            
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

// 安灯管理折叠菜单组件
function AndonMenu({ subItems, pathname }: { subItems: any[], pathname: string }) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const isAnyActive = subItems.some(item => pathname === item.href || pathname.startsWith(item.href + "/"));
  
  return (
    <div className="mt-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isAnyActive 
            ? "bg-gradient-to-r from-amber-500/20 to-orange-500/10 text-amber-400 border border-amber-500/30" 
            : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
        }`}
      >
        <div className="flex items-center gap-3">
          <Lamp className="h-5 w-5" />
          <span>安灯管理</span>
        </div>
        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      
      {isExpanded && (
        <div className="ml-3 mt-2 space-y-1 border-l border-white/10 pl-3">
          {subItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/10 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 生产管理折叠菜单组件
function ProductionMenu({ subItems, pathname }: { subItems: any[], pathname: string }) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const isAnyActive = subItems.some(item => pathname === item.href || pathname.startsWith(item.href + "/"));
  
  return (
    <div className="mt-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isAnyActive 
            ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/10 text-blue-400 border border-blue-500/30" 
            : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
        }`}
      >
        <div className="flex items-center gap-3">
          <Factory className="h-5 w-5" />
          <span>生产管理</span>
        </div>
        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      
      {isExpanded && (
        <div className="ml-3 mt-2 space-y-1 border-l border-white/10 pl-3">
          {subItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/10 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 设备管理折叠菜单组件
function EquipmentMenu({ subItems, pathname }: { subItems: any[], pathname: string }) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const isAnyActive = subItems.some(item => pathname === item.href || pathname.startsWith(item.href + "/"));
  
  return (
    <div className="mt-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isAnyActive 
            ? "bg-gradient-to-r from-orange-500/20 to-amber-500/10 text-orange-400 border border-orange-500/30" 
            : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
        }`}
      >
        <div className="flex items-center gap-3">
          <Settings className="h-5 w-5" />
          <span>设备管理</span>
        </div>
        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      
      {isExpanded && (
        <div className="ml-3 mt-2 space-y-1 border-l border-white/10 pl-3">
          {subItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/10 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 主数据折叠菜单组件
function MasterDataMenu({ subItems, pathname }: { subItems: any[], pathname: string }) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const isAnyActive = subItems.some(item => pathname === item.href || pathname.startsWith(item.href + "/"));
  
  return (
    <div className="mt-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isAnyActive 
            ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-400 border border-emerald-500/30" 
            : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
        }`}
      >
        <div className="flex items-center gap-3">
          <Database className="h-5 w-5" />
          <span>主数据</span>
        </div>
        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      
      {isExpanded && (
        <div className="ml-3 mt-2 space-y-1 border-l border-white/10 pl-3">
          {subItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/10 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 报表看板折叠菜单组件
function ReportMenu({ subItems, pathname }: { subItems: any[], pathname: string }) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const isAnyActive = subItems.some(item => pathname === item.href || pathname.startsWith(item.href + "/"));
  
  return (
    <div className="mt-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isAnyActive 
            ? "bg-gradient-to-r from-purple-500/20 to-pink-500/10 text-purple-400 border border-purple-500/30" 
            : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
        }`}
      >
        <div className="flex items-center gap-3">
          <ClipboardCheck className="h-5 w-5" />
          <span>报表看板</span>
        </div>
        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      
      {isExpanded && (
        <div className="ml-3 mt-2 space-y-1 border-l border-white/10 pl-3">
          {subItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-purple-500/20 to-pink-500/10 text-purple-400 border border-purple-500/30 shadow-lg shadow-purple-500/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
