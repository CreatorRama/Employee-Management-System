import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import type { Employee } from "../types";

const emptyForm = {
  employeeId: "",
  name: "",
  email: "",
  password: "",
  phone: "",
  department: "",
  designation: "",
  salary: "",
  joiningDate: "",
  status: "Active",
  role: "Employee",
  reportingManager: "",
};

export default function EmployeeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState(emptyForm);
  const [managers, setManagers] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    api.get("/employees", { params: { limit: 100 } }).then(({ data }) => setManagers(data.employees));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/employees/${id}`)
      .then(({ data }) => {
        setForm({
          employeeId: data.employeeId,
          name: data.name,
          email: data.email,
          password: "",
          phone: data.phone,
          department: data.department,
          designation: data.designation,
          salary: String(data.salary),
          joiningDate: data.joiningDate?.slice(0, 10) || "",
          status: data.status,
          role: data.role,
          reportingManager: data.reportingManager?._id || data.reportingManager || "",
        });
      })
      .catch(() => setError("Failed to load employee"))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);

    const payload: Record<string, unknown> = {
      ...form,
      salary: Number(form.salary),
      reportingManager: form.reportingManager || null,
    };
    if (isEdit && !form.password) delete payload.password;

    try {
      if (isEdit) {
        await api.put(`/employees/${id}`, payload);
      } else {
        await api.post("/employees", payload);
      }
      navigate("/employees");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save employee");
      if (err.response?.data?.errors) {
        const fe: Record<string, string> = {};
        err.response.data.errors.forEach((e: { field: string; message: string }) => {
          fe[e.field] = e.message;
        });
        setFieldErrors(fe);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1">
          <Navbar title={isEdit ? "Edit Employee" : "Add Employee"} />
          <main className="p-6 text-sm text-slate-400">Loading…</main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Navbar title={isEdit ? "Edit Employee" : "Add Employee"} />
        <main className="p-6">
          <form onSubmit={handleSubmit} className="card max-w-3xl p-6">
            {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Employee ID</label>
                <input
                  className="input"
                  required
                  disabled={isEdit}
                  value={form.employeeId}
                  onChange={(e) => handleChange("employeeId", e.target.value)}
                />
                {fieldErrors.employeeId && <p className="mt-1 text-xs text-red-500">{fieldErrors.employeeId}</p>}
              </div>
              <div>
                <label className="label">Full Name</label>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
                {fieldErrors.name && <p className="mt-1 text-xs text-red-500">{fieldErrors.name}</p>}
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  required
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
                {fieldErrors.email && <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>}
              </div>
              <div>
                <label className="label">{isEdit ? "New Password (optional)" : "Password"}</label>
                <input
                  type="password"
                  className="input"
                  required={!isEdit}
                  value={form.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder={isEdit ? "Leave blank to keep current password" : ""}
                />
                {fieldErrors.password && <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>}
              </div>
              <div>
                <label className="label">Phone</label>
                <input
                  className="input"
                  required
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value.replace(/\D/g, ""))}
                />
                {fieldErrors.phone && <p className="mt-1 text-xs text-red-500">{fieldErrors.phone}</p>}
              </div>
              <div>
                <label className="label">Department</label>
                <input
                  className="input"
                  required
                  value={form.department}
                  onChange={(e) => handleChange("department", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Designation</label>
                <input
                  className="input"
                  required
                  value={form.designation}
                  onChange={(e) => handleChange("designation", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Salary</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  required
                  value={form.salary}
                  onChange={(e) => handleChange("salary", e.target.value)}
                />
                {fieldErrors.salary && <p className="mt-1 text-xs text-red-500">{fieldErrors.salary}</p>}
              </div>
              <div>
                <label className="label">Joining Date</label>
                <input
                  type="date"
                  className="input"
                  required
                  value={form.joiningDate}
                  onChange={(e) => handleChange("joiningDate", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  className="input"
                  value={form.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="label">Role</label>
                <select
                  className="input"
                  value={form.role}
                  onChange={(e) => handleChange("role", e.target.value)}
                >
                  <option value="Employee">Employee</option>
                  <option value="HR">HR</option>
                  <option value="SuperAdmin" disabled={user?.role !== "SuperAdmin"}>
                    Super Admin{user?.role !== "SuperAdmin" ? " (Super Admin only)" : ""}
                  </option>
                </select>
              </div>
              <div>
                <label className="label">Reporting Manager</label>
                <select
                  className="input"
                  value={form.reportingManager}
                  onChange={(e) => handleChange("reportingManager", e.target.value)}
                >
                  <option value="">None</option>
                  {managers
                    .filter((m) => m._id !== id)
                    .map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} · {m.designation}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => navigate("/employees")}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Employee"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
