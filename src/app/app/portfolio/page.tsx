"use client";

import { useState, useEffect } from "react";
import { Globe, CloudUpload, Download, CheckCircle2, AlertCircle, Loader2, ExternalLink } from "lucide-react";

interface Deployment {
  id: string;
  domain_name: string;
  target: "CLOUDFLARE_PAGES" | "AWS_S3" | "LOCAL_ZIP";
  status: "PENDING" | "DEPLOYING" | "LIVE" | "FAILED";
  url?: string;
  created_at: string;
  uptime_status?: "UP" | "DOWN" | "UNKNOWN";
  last_checked?: string;
}

interface DeploymentsResponse {
  data: Deployment[];
}

export default function PortfolioPage() {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ live: 0, pending: 0, failed: 0, total: 0 });

  useEffect(() => {
    async function fetchDeployments() {
      setLoading(true);
      try {
        const res = await fetch("/api/v1/portfolio/monitoring");
        const json: DeploymentsResponse = await res.json();
        if (res.ok && json.data) {
          setDeployments(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch deployments:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDeployments();
  }, []);

  useEffect(() => {
    setStats({
      live: deployments.filter((d) => d.status === "LIVE").length,
      pending: deployments.filter((d) => d.status === "PENDING" || d.status === "DEPLOYING").length,
      failed: deployments.filter((d) => d.status === "FAILED").length,
      total: deployments.length,
    });
  }, [deployments]);

  const getStatusConfig = (status: Deployment["status"]) => {
    switch (status) {
      case "LIVE":
        return { bg: "#DCFCE7", fg: "#16A34A", icon: CheckCircle2, label: "Live" };
      case "PENDING":
        return { bg: "#FEF3C7", fg: "#D97706", icon: Loader2, label: "Pending" };
      case "DEPLOYING":
        return { bg: "#DBEAFE", fg: "#3C81F5", icon: Loader2, label: "Deploying" };
      case "FAILED":
        return { bg: "#FEE2E2", fg: "#DC2626", icon: AlertCircle, label: "Failed" };
      default:
        return { bg: "#F4F4F4", fg: "#737373", icon: AlertCircle, label: "Unknown" };
    }
  };

  const getUptimeConfig = (status?: Deployment["uptime_status"]) => {
    switch (status) {
      case "UP":
        return { bg: "#DCFCE7", fg: "#16A34A", label: "UP" };
      case "DOWN":
        return { bg: "#FEE2E2", fg: "#DC2626", label: "DOWN" };
      default:
        return { bg: "#F4F4F4", fg: "#737373", label: "Unknown" };
    }
  };

  const getTargetIcon = (target: Deployment["target"]) => {
    switch (target) {
      case "CLOUDFLARE_PAGES":
        return <CloudUpload className="w-4 h-4" strokeWidth={2} />;
      case "AWS_S3":
        return <Globe className="w-4 h-4" strokeWidth={2} />;
      case "LOCAL_ZIP":
        return <Download className="w-4 h-4" strokeWidth={2} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[783] tracking-[-0.042em] text-[#141414]">
            Live Portfolio
          </h1>
          <p className="text-[13px] text-[#737373] mt-1">
            Pantau status deployment dan uptime domain yang sudah live
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#141414] text-white text-[13px] font-medium hover:bg-[#2e2e2e] transition-colors">
          <CloudUpload className="w-4 h-4" strokeWidth={2} />
          Deploy Baru
        </button>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Total Deploy</div>
          <div className="text-[26px] font-mono font-semibold text-[#141414] tracking-[-0.04em] leading-[1.1]">{stats.total}</div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Live &amp; UP</div>
          <div className="text-[26px] font-mono font-semibold text-[#16A34A] tracking-[-0.04em] leading-[1.1]">{stats.live}</div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Pending</div>
          <div className="text-[26px] font-mono font-semibold text-[#D97706] tracking-[-0.04em] leading-[1.1]">{stats.pending}</div>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
          <div className="text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Failed</div>
          <div className="text-[26px] font-mono font-semibold text-[#DC2626] tracking-[-0.04em] leading-[1.1]">{stats.failed}</div>
        </div>
      </div>

      {/* Deployments Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#3C81F5] animate-spin" strokeWidth={2} />
          </div>
        ) : deployments.length === 0 ? (
          <div className="text-center py-20">
            <Globe className="w-12 h-12 text-[#737373] mx-auto mb-3" strokeWidth={1.5} />
            <h3 className="text-[#141414] font-medium mb-1">Belum ada deployment</h3>
            <p className="text-[#737373] text-[13px] mb-4">
              Deploy domain pertama Anda dari halaman Restore atau Candidates
            </p>
            <button className="flex items-center gap-2 mx-auto px-4 py-2 rounded-[8px] bg-[#141414] text-white text-[13px] font-medium hover:bg-[#2e2e2e] transition-colors">
              <CloudUpload className="w-4 h-4" strokeWidth={2} />
              Deploy Domain
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 text-left text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Domain</th>
                  <th className="px-4 py-3 text-left text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Target</th>
                  <th className="px-4 py-3 text-left text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Uptime</th>
                  <th className="px-4 py-3 text-left text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">URL</th>
                  <th className="px-4 py-3 text-left text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Dibuat</th>
                  <th className="px-4 py-3 text-right text-[11px] font-mono font-medium text-[#737373] uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB}">
                {deployments.map((deployment) => {
                  const statusConfig = getStatusConfig(deployment.status);
                  const uptimeConfig = getUptimeConfig(deployment.uptime_status);
                  const StatusIcon = statusConfig.icon;
                  return (
                    <tr key={deployment.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-mono text-[13px] font-semibold text-[#141414]">{deployment.domain_name}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-[12px] text-[#737373]">
                          {getTargetIcon(deployment.target)}
                          <span className="font-mono uppercase">{deployment.target.replace("_", " ")}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[10px] font-mono font-medium uppercase"
                          style={{ backgroundColor: statusConfig.bg, color: statusConfig.fg }}
                        >
                          <StatusIcon className="w-3 h-3" strokeWidth={2} />
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-[4px] text-[10px] font-mono font-medium uppercase"
                          style={{ backgroundColor: uptimeConfig.bg, color: uptimeConfig.fg }}
                        >
                          {uptimeConfig.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {deployment.url ? (
                          <a
                            href={deployment.url}
                            target="_blank"
                            rel="noopener"
                            className="flex items-center gap-1.5 text-[12px] font-mono text-[#3C81F5] hover:underline truncate max-w-[200px] block"
                          >
                            <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                            {deployment.url}
                          </a>
                        ) : (
                          <span className="text-[12px] text-[#737373]">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[12px] font-mono text-[#737373]">
                        {new Date(deployment.created_at).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {deployment.url && (
                            <a
                              href={deployment.url}
                              target="_blank"
                              rel="noopener"
                              className="p-2 rounded-[8px] border border-[#E5E7EB] text-[#737373] hover:bg-[#F4F4F4] hover:text-[#141414] transition-colors"
                              title="Buka situs"
                            >
                              <ExternalLink className="w-4 h-4" strokeWidth={2} />
                            </a>
                          )}
                          <button
                            className="p-2 rounded-[8px] border border-[#E5E7EB] text-[#737373] hover:bg-[#F4F4F4] hover:text-[#141414] transition-colors"
                            title="Cek uptime"
                          >
                            <Globe className="w-4 h-4" strokeWidth={2} />
                          </button>
                          {deployment.status === "FAILED" && (
                            <button
                              className="p-2 rounded-[8px] border border-[#E5E7EB] text-[#737373] hover:bg-[#F4F4F4] hover:text-[#141414] transition-colors"
                              title="Deploy ulang"
                            >
                              <CloudUpload className="w-4 h-4" strokeWidth={2} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[12px] p-6">
        <h3 className="font-display font-semibold text-[15px] text-[#141414] mb-3">
          Monitoring Portfolio
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[13px] text-[#737373]">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#141414] text-white text-[11px] font-mono flex items-center justify-center flex-shrink-0 mt-0.5">1</div>
            <div>
              <p className="font-medium text-[#141414] mb-1">Auto Monitoring</p>
              <p>GitHub Actions cron job mengecek uptime &amp; expiry SSL setiap 6 jam</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#141414] text-white text-[11px] font-mono flex items-center justify-center flex-shrink-0 mt-0.5">2</div>
            <div>
              <p className="font-medium text-[#141414] mb-1">Alert Threshold</p>
              <p>Notifikasi ke admin jika domain DOWN &gt; 5 menit atau SSL expiry &lt; 30 hari</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#141414] text-white text-[11px] font-mono flex items-center justify-center flex-shrink-0 mt-0.5">3</div>
            <div>
              <p className="font-medium text-[#141414] mb-1">Cost Tracking</p>
              <p>Admin panel menampilkan biaya hosting per domain (FR-18)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}