import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import type { DashboardStats } from "../types";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const canViewStats = user?.role === "SuperAdmin" || user?.role === "HR";

  useEffect(() => {
    if (!canViewStats) {
      setLoading(false);
      return;
    }
    api
      .get("/dashboard/stats")
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, [canViewStats]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Navbar title="Dashboard" />
        <main className="p-6">
          <p className="mb-6 text-slate-500 dark:text-slate-400">
            Welcome back, <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.name}</span>.
          </p>

          {!canViewStats && (
            <div className="card p-6">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Organization-wide statistics are visible to HR and Super Admin. Use the sidebar to view
                your profile or the org chart.
              </p>
            </div>
          )}

          {canViewStats && loading && <p className="text-sm text-slate-400">Loading stats…</p>}

          {canViewStats && stats && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Employees" value={stats.totalEmployees} accent="#3d67f5" />
                <StatCard label="Active Employees" value={stats.activeEmployees} accent="#10b981" />
                <StatCard label="Inactive Employees" value={stats.inactiveEmployees} accent="#94a3b8" />
                <StatCard label="Departments" value={stats.departmentCount} accent="#f59e0b" />
              </div>

              <div className="card mt-6 p-5">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Employees by department
                </h2>
                <div className="space-y-3">
                  {stats.departmentBreakdown.map((d) => {
                    const pct = stats.totalEmployees
                      ? Math.round((d.count / stats.totalEmployees) * 100)
                      : 0;
                    return (
                      <div key={d.department}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>{d.department}</span>
                          <span className="mono text-slate-400">{d.count}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-primary-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
