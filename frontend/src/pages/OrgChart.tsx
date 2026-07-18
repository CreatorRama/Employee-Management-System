import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import OrgTreeNode from "../components/OrgTreeNode";
import api from "../api/axios";
import type { OrgTreeNode as Node } from "../types";

export default function OrgChart() {
  const [tree, setTree] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/organization/tree")
      .then(({ data }) => setTree(data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load org chart"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Navbar title="Organization Chart" />
        <main className="p-6">
          {loading && <p className="text-sm text-slate-400">Loading org chart…</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {!loading && !error && (
            <div className="card p-6">
              {tree.length === 0 ? (
                <p className="text-sm text-slate-400">No employees found.</p>
              ) : (
                tree.map((node) => <OrgTreeNode key={node._id} node={node} />)
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
