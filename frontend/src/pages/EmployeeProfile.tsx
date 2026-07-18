import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import type { Employee, ManagerRef } from "../types";

export default function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [reportees, setReportees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingSelf, setEditingSelf] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const isOwnProfile = user?._id === id;
  const canManage = user?.role === "SuperAdmin" || user?.role === "HR";

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([api.get(`/employees/${id}`), api.get(`/employees/${id}/reportees`)])
      .then(([empRes, repRes]) => {
        setEmployee(empRes.data);
        setPhone(empRes.data.phone);
        setReportees(repRes.data);
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load profile"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSelfSave = async () => {
    setSaving(true);
    setSaveMsg("");
    try {
      const payload: Record<string, string> = { phone };
      if (password) payload.password = password;
      await api.put(`/employees/${id}`, payload);
      setSaveMsg("Profile updated");
      setPassword("");
      setEditingSelf(false);
      load();
    } catch (err: any) {
      setSaveMsg(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1">
          <Navbar title="Employee Profile" />
          <main className="p-6 text-sm text-slate-400">Loading…</main>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1">
          <Navbar title="Employee Profile" />
          <main className="p-6 text-sm text-red-600">{error || "Employee not found"}</main>
        </div>
      </div>
    );
  }

  const manager = employee.reportingManager as ManagerRef | null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Navbar title="Employee Profile" />
        <main className="p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="card p-6 lg:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-lg font-bold text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                    {employee.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{employee.name}</h2>
                    <p className="text-sm text-slate-400">
                      {employee.designation} · {employee.department}
                    </p>
                  </div>
                </div>
                <span
                  className={`badge ${
                    employee.status === "Active"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                      : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  }`}
                >
                  {employee.status}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="label">Employee ID</dt>
                  <dd className="mono text-sm">{employee.employeeId}</dd>
                </div>
                <div>
                  <dt className="label">Role</dt>
                  <dd className="text-sm">{employee.role}</dd>
                </div>
                <div>
                  <dt className="label">Email</dt>
                  <dd className="text-sm">{employee.email}</dd>
                </div>
                <div>
                  <dt className="label">Phone</dt>
                  <dd className="text-sm">
                    {editingSelf ? (
                      <input
                        className="input"
                        value={phone}
                        maxLength={10}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      />
                    ) : (
                      employee.phone
                    )}
                  </dd>
                </div>
                {canManage && (
                  <div>
                    <dt className="label">Salary</dt>
                    <dd className="mono text-sm">₹{employee.salary.toLocaleString("en-IN")}</dd>
                  </div>
                )}
                <div>
                  <dt className="label">Joining Date</dt>
                  <dd className="text-sm">{new Date(employee.joiningDate).toLocaleDateString()}</dd>
                </div>
                <div>
                  <dt className="label">Reporting Manager</dt>
                  <dd className="text-sm">
                    {manager ? (
                      <button
                        className="text-primary-600 hover:underline"
                        onClick={() => navigate(`/employees/${manager._id}`)}
                      >
                        {manager.name} ({manager.designation})
                      </button>
                    ) : (
                      <span className="text-slate-400">None (top of hierarchy)</span>
                    )}
                  </dd>
                </div>
              </dl>

              {isOwnProfile && (
                <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                  {editingSelf ? (
                    <div className="space-y-3">
                      <div>
                        <label className="label">New Password (optional)</label>
                        <input
                          type="password"
                          className="input max-w-xs"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Leave blank to keep current password"
                        />
                      </div>
                      {saveMsg && <p className="text-sm text-slate-500">{saveMsg}</p>}
                      <div className="flex gap-2">
                        <button className="btn-primary" onClick={handleSelfSave} disabled={saving}>
                          {saving ? "Saving…" : "Save"}
                        </button>
                        <button className="btn-secondary" onClick={() => setEditingSelf(false)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button className="btn-secondary" onClick={() => setEditingSelf(true)}>
                      Edit my phone / password
                    </button>
                  )}
                </div>
              )}

              {canManage && !isOwnProfile && (
                <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <button className="btn-secondary" onClick={() => navigate(`/employees/${id}/edit`)}>
                    Edit Employee
                  </button>
                </div>
              )}
            </div>

            <div className="card p-6">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Direct Reports ({reportees.length})
              </h3>
              {reportees.length === 0 ? (
                <p className="text-sm text-slate-400">No direct reports.</p>
              ) : (
                <ul className="space-y-2">
                  {reportees.map((r) => (
                    <li key={r._id}>
                      <button
                        onClick={() => navigate(`/employees/${r._id}`)}
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {r.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{r.name}</p>
                          <p className="text-xs text-slate-400">{r.designation}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
