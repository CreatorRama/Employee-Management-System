import { useState } from "react";
import api from "../api/axios";

interface Props {
  onClose: () => void;
  onImported: () => void;
}

interface ImportResult {
  message: string;
  created: number;
  failed: number;
  errors: { row: number; message: string }[];
}

export default function CSVImportModal({ onClose, onImported }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState("");

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("csvFile", file);
      const { data } = await api.post("/employees/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(data);
      onImported();
    } catch (err: any) {
      setError(err.response?.data?.message || "Import failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="card w-full max-w-md p-6">
        <h2 className="mb-1 text-lg font-bold">Import employees from CSV</h2>
        <p className="mb-4 text-sm text-slate-400">
          Columns: employeeId, name, email, password, phone, department, designation, salary,
          joiningDate, status, role
        </p>

        <input
          type="file"
          accept=".csv"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="input mb-4"
        />

        {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

        {result && (
          <div className="mb-4 rounded-lg bg-slate-50 dark:bg-slate-800 p-3 text-sm">
            <p>
              Created <strong>{result.created}</strong>, failed <strong>{result.failed}</strong>
            </p>
            {result.errors.length > 0 && (
              <ul className="mt-2 max-h-32 list-disc overflow-y-auto pl-5 text-xs text-red-500">
                {result.errors.map((e, i) => (
                  <li key={i}>
                    Row {e.row}: {e.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn-primary" onClick={handleImport} disabled={!file || loading}>
            {loading ? "Importing…" : "Import"}
          </button>
        </div>
      </div>
    </div>
  );
}
