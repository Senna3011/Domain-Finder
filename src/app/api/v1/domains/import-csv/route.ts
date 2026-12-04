import { NextResponse } from "next/server";
import { createClientService } from "@/lib/supabase/client";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { csv, source_type = "manual" } = body as {
      csv?: string;
      source_type?: string;
    };

    if (!csv) {
      return NextResponse.json(
        { error: "CSV data diperlukan" },
        { status: 400 }
      );
    }

    const lines = csv.trim().split("\n");
    if (lines.length < 2) {
      return NextResponse.json(
        { error: "CSV harus memiliki header dan minimal satu baris data" },
        { status: 400 }
      );
    }

    const header = lines[0].split(",").map((h) => h.trim());
    const domainIdx = header.indexOf("domain");
    if (domainIdx === -1) {
      return NextResponse.json(
        { error: "CSV harus memiliki kolom 'domain'" },
        { status: 400 }
      );
    }

    interface DomainRow {
      domain_name: string;
      source_type: string;
      availability_status: string;
      pipeline_stage: string;
    }

    const domains: DomainRow[] = [];
    const seen = new Set<string>();

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c: string) => c.trim());
      const domainName = cols[domainIdx]?.toLowerCase().replace(/\s+/g, "");

      if (!domainName || seen.has(domainName)) continue;
      seen.add(domainName);

      domains.push({
        domain_name: domainName,
        source_type,
        availability_status: "UNKNOWN",
        pipeline_stage: "DISCOVERED",
      });
    }

    const supabase = createClientService();

    const { data: existing, error: selErr } = await supabase
      .from("domains")
      .select("domain_name");
    if (selErr) throw selErr;
    const existingSet = new Set((existing ?? []).map((d) => d.domain_name));

    const toInsert = domains.filter((d) => !existingSet.has(d.domain_name));
    const duplicates = domains.length - toInsert.length;

    if (toInsert.length > 0) {
      const { data, error } = await supabase
        .from("domains")
        .insert(toInsert)
        .select();
      if (error) throw error;
      return NextResponse.json({
        success: true,
        imported: data?.length ?? 0,
        duplicates,
      });
    }

    return NextResponse.json({ success: true, imported: 0, duplicates });
  } catch (e) {
    console.error("import-csv error:", e);
    return NextResponse.json(
      { error: "Gagal mengimpor CSV" },
      { status: 500 }
    );
  }
}