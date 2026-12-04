import { NextResponse } from "next/server";
import { CloudflarePagesAdapter } from "@/adapters/deploy/cloudflare-pages";

const cfAdapter = new CloudflarePagesAdapter();

export async function POST(request: Request) {
  try {
    const { domain, bundleZipBase64 } = await request.json() as {
      domain?: string;
      bundleZipBase64?: string;
    };

    if (!domain || !bundleZipBase64) {
      return NextResponse.json(
        { error: "domain dan bundleZip diperlukan" },
        { status: 400 }
      );
    }

    const bundleZip = Buffer.from(bundleZipBase64, "base64");

    const result = await cfAdapter.deploy(bundleZip, domain);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      url: result.url,
      jobId: result.jobId,
    });
  } catch {
    return NextResponse.json({ error: "Deploy gagal" }, { status: 500 });
  }
}