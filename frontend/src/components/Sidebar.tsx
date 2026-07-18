import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSidebar } from "../context/SidebarContext";

const linkBase =
  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors";
const active = "bg-primary-600 text-white";
const inactive =
  "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800";

export default function Sidebar() {
  const { user } = useAuth();
  const { isOpen, close } = useSidebar();
  const canManage = user?.role === "SuperAdmin" || user?.role === "HR";

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 transition-transform duration-200 ease-in-out
        md:static md:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-8 flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 font-mono text-sm font-bold text-white">
              E
            </div>
            <span className="text-lg font-bold tracking-tight">EMS</span>
          </div>
          <button
            onClick={close}
            className="text-slate-400 hover:text-slate-600 md:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          <NavLink to="/dashboard" onClick={close} className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}>
            Dashboard
          </NavLink>
          {canManage && (
            <NavLink to="/employees" onClick={close} className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}>
              Employees
            </NavLink>
          )}
          <NavLink to="/organization" onClick={close} className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}>
            Org Chart
          </NavLink>
          <NavLink
            to={`/employees/${user?._id}`}
            onClick={close}
            className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}
          >
            My Profile
          </NavLink>
        </nav>

        <div className="mt-auto rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
          Signed in as <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.role}</span>
        </div>
      </aside>
    </>
  );
}