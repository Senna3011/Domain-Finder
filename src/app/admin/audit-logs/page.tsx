"use client";

import { useState, useEffect } from "react";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/audit-logs?limit=100")
      .then((res) => res.json())
      .then((data) => {
        setLogs(data.data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20 text-[#737373]">Memuat...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
          Audit Logs
        </h1>
        <p className="text-[13px] text-[#737373] mt-1">
          Riwayat aktivitas pengguna dan sistem
        </p>
      </div>
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden shadow-[0_1px_4px_-2px_rgba(36,36,36,0.08)]">
        <table className="w-full text-left">
          <thead className="bg-[#F9FAFB]">
            <tr>
              <th className="px-4 py-2.5 text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Waktu</th>
              <th className="px-4 py-2.5 text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Tindakan</th>
              <th className="px-4 py-2.5 text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">User</th>
              <th className="px-4 py-2.5 text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {logs.map((log, i) => (
              <tr key={i} className="hover:bg-[#F9FAFB]">
                <td className="px-4 py-2.5 text-[12px] font-mono text-[#737373]">
                  {String((log.created_at as string | null) ?? "-")}
                </td>
                <td className="px-4 py-2.5 text-[12px] text-[#141414]">
                  {String((log.action as string | null) ?? "-")}
                </td>
                <td className="px-4 py-2.5 text-[12px] text-[#141414]">
                  {String((log.user_email as string | null) ?? "-")}
                </td>
                <td className="px-4 py-2.5 text-[12px] font-mono text-[#737373]">
                  {String((log.details as string | null) ?? "-")}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-[#737373]">
                  Tidak ada audit logs
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}