import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import EmployeeTable from "../components/EmployeeTable";
import CSVImportModal from "../components/CSVImportModal";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import type { Employee, Pagination } from "../types";

export default function Employees() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [showImport, setShowImport] = useState(false);

  const canDelete = user?.role === "SuperAdmin";

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/employees", {
        params: { search, department, role, status, sortBy, order, page, limit: 10 },
      });
      setEmployees(data.employees);
      setPagination(data.pagination);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, [search, department, role, status, sortBy, order, page]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setOrder("asc");
    }
  };

  const handleDelete = async (employee: Employee) => {
    if (!window.confirm(`Soft-delete ${employee.name}? This can be reversed by an administrator in the database.`)) {
      return;
    }
    try {
      await api.delete(`/employees/${employee._id}`);
      fetchEmployees();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete employee");
    }
  };

  const departments = Array.from(new Set(employees.map((e) => e.department))).filter(Boolean);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Navbar title="Employees" />
        <main className="p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <input
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                className="input w-64"
              />
              <select
                value={department}
                onChange={(e) => {
                  setPage(1);
                  setDepartment(e.target.value);
                }}
                className="input w-40"
              >
                <option value="">All departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={role}
                onChange={(e) => {
                  setPage(1);
                  setRole(e.target.value);
                }}
                className="input w-36"
              >
                <option value="">All roles</option>
                <option value="SuperAdmin">Super Admin</option>
                <option value="HR">HR</option>
                <option value="Employee">Employee</option>
              </select>
              <select
                value={status}
                onChange={(e) => {
                  setPage(1);
                  setStatus(e.target.value);
                }}
                className="input w-36"
              >
                <option value="">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button className="btn-secondary" onClick={() => setShowImport(true)}>
                Import CSV
              </button>
              <button className="btn-primary" onClick={() => navigate("/employees/new")}>
                + Add Employee
              </button>
            </div>
          </div>

          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          {loading ? (
            <p className="text-sm text-slate-400">Loading employees…</p>
          ) : (
            <EmployeeTable
              employees={employees}
              sortBy={sortBy}
              order={order}
              onSort={handleSort}
              canDelete={canDelete}
              onDelete={handleDelete}
            />
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <p className="text-slate-400">
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} employees
              </p>
              <div className="flex gap-2">
                <button
                  className="btn-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <button
                  className="btn-secondary"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {showImport && (
        <CSVImportModal
          onClose={() => setShowImport(false)}
          onImported={() => {
            fetchEmployees();
          }}
        />
      )}
    </div>
  );
}
