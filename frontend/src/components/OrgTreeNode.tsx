import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { OrgTreeNode as Node } from "../types";

export default function OrgTreeNode({ node, depth = 0 }: { node: Node; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 1);
  const navigate = useNavigate();
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className={depth > 0 ? "ml-6 border-l border-slate-200 dark:border-slate-800 pl-4" : ""}>
      <div className="my-1.5 flex items-center gap-2">
        {hasChildren ? (
          <button
            onClick={() => setExpanded((e) => !e)}
            className="flex h-5 w-5 items-center justify-center rounded text-xs text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {expanded ? "−" : "+"}
          </button>
        ) : (
          <span className="w-5" />
        )}
        <button
          onClick={() => navigate(`/employees/${node._id}`)}
          className="card flex items-center gap-3 px-3 py-2 text-left hover:border-primary-400"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700 dark:bg-primary-900 dark:text-primary-300">
            {node.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">{node.name}</p>
            <p className="text-xs text-slate-400">
              {node.designation} · {node.department}
            </p>
          </div>
          {hasChildren && (
            <span className="badge ml-2 bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300">
              {node.children.length} report{node.children.length > 1 ? "s" : ""}
            </span>
          )}
        </button>
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <OrgTreeNode key={child._id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
