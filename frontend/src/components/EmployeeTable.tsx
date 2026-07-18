import { useNavigate } from "react-router-dom";
import type { Employee } from "../types";

interface Props {
  employees: Employee[];
  sortBy: string;
  order: "asc" | "desc";
  onSort: (field: string) => void;
  canDelete: boolean;
  onDelete: (employee: Employee) => void;
}

function SortHeader({
  field,
  label,
  sortBy,
  order,
  onSort,
}: {
  field: string;
  label: string;
  sortBy: string;
  order: "asc" | "desc";
  onSort: (field: string) => void;
}) {
  const isActive = sortBy === field;
  return (
    <th
      onClick={() => onSort(field)}
      className="cursor-pointer select-none px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-primary-600 dark:text-slate-400"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {isActive && <span>{order === "asc" ? "▲" : "▼"}</span>}
      </span>
    </th>
  );
}

export default function EmployeeTable({ employees, sortBy, order, onSort, canDelete, onDelete }: Props) {
  const navigate = useNavigate();

  return (
    <div className="card overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-800/50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              ID
            </th>
            <SortHeader field="name" label="Name" sortBy={sortBy} order={order} onSort={onSort} />
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Department
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Designation
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Role
            </th>
            <SortHeader field="joiningDate" label="Joined" sortBy={sortBy} order={order} onSort={onSort} />
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Status
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {employees.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-400">
                No employees match your filters.
              </td>
            </tr>
          )}
          {employees.map((emp) => (
            <tr key={emp._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <td className="mono px-4 py-3 text-xs text-slate-500">{emp.employeeId}</td>
              <td className="px-4 py-3">
                <div className="font-medium">{emp.name}</div>
                <div className="text-xs text-slate-400">{emp.email}</div>
              </td>
              <td className="px-4 py-3 text-sm">{emp.department}</td>
              <td className="px-4 py-3 text-sm">{emp.designation}</td>
              <td className="px-4 py-3 text-sm">{emp.role}</td>
              <td className="px-4 py-3 text-sm">{new Date(emp.joiningDate).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <span
                  className={`badge ${
                    emp.status === "Active"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                      : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  }`}
                >
                  {emp.status}
                </span>
              </td>
              <td className="px-4 py-3 text-right text-sm">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => navigate(`/employees/${emp._id}`)}
                    className="text-primary-600 hover:underline"
                  >
                    View
                  </button>
                  <button
                    onClick={() => navigate(`/employees/${emp._id}/edit`)}
                    className="text-slate-500 hover:underline dark:text-slate-400"
                  >
                    Edit
                  </button>
                  {canDelete && (
                    <button onClick={() => onDelete(emp)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
