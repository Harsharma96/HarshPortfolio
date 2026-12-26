import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  defaultPortfolioData,
  mergeWithDefaults,
  type PortfolioData,
} from "@/data/portfolioDefaults";

export const dynamic = "force-dynamic";

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const KV_KEY = "harsh_portfolio_data_v1";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";

const LOCAL_FILE = path.join(process.cwd(), "data", "portfolio.json");
const IS_VERCEL = process.env.VERCEL === "1";

type StorageMode = "kv" | "supabase" | "local-file" | "default";

function detectWriteMode(): StorageMode {
  if (KV_URL && KV_TOKEN) return "kv";
  if (SUPABASE_URL && SUPABASE_KEY) return "supabase";
  if (!IS_VERCEL) return "local-file";
  return "default";
}

async function readFromKV(): Promise<PortfolioData | null> {
  const res = await fetch(`${KV_URL.replace(/\/$/, "")}/get/${KV_KEY}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { result?: string | null };
  if (!json?.result) return null;
  const parsed = typeof json.result === "string" ? JSON.parse(json.result) : json.result;
  return mergeWithDefaults(parsed);
}

async function writeToKV(data: PortfolioData): Promise<void> {
  const res = await fetch(`${KV_URL.replace(/\/$/, "")}/set/${KV_KEY}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(data)),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV write failed: ${res.status}`);
}

async function deleteFromKV(): Promise<void> {
  await fetch(`${KV_URL.replace(/\/$/, "")}/del/${KV_KEY}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    cache: "no-store",
  });
}

async function readFromSupabase(): Promise<PortfolioData | null> {
  const base = SUPABASE_URL.replace(/\/$/, "");
  const res = await fetch(
    `${base}/rest/v1/portfolio_store?id=eq.main&select=payload&limit=1`,
    {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      cache: "no-store",
    }
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ payload?: unknown }>;
  if (!rows?.[0]?.payload) return null;
  return mergeWithDefaults(rows[0].payload);
}

async function writeToSupabase(data: PortfolioData): Promise<void> {
  const base = SUPABASE_URL.replace(/\/$/, "");
  const res = await fetch(`${base}/rest/v1/portfolio_store`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify([{ id: "main", payload: data, updated_at: new Date().toISOString() }]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase write failed: ${res.status}`);
}

async function deleteFromSupabase(): Promise<void> {
  const base = SUPABASE_URL.replace(/\/$/, "");
  await fetch(`${base}/rest/v1/portfolio_store?id=eq.main`, {
    method: "DELETE",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    cache: "no-store",
  });
}

async function readFromLocalFile(): Promise<PortfolioData | null> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeToLocalFile(data: PortfolioData): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(data, null, 2), "utf8");
}

async function deleteLocalFile(): Promise<void> {
  try {
    await fs.unlink(LOCAL_FILE);
  } catch {
    // ignore if missing
  }
}

export async function GET() {
  try {
    const writeMode = detectWriteMode();

    if (writeMode === "kv") {
      const saved = await readFromKV();
      return NextResponse.json(
        {
          success: true,
          mode: "kv" as StorageMode,
          hasSaved: Boolean(saved),
          data: saved ?? defaultPortfolioData,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    if (writeMode === "supabase") {
      const saved = await readFromSupabase();
      return NextResponse.json(
        {
          success: true,
          mode: "supabase" as StorageMode,
          hasSaved: Boolean(saved),
          data: saved ?? defaultPortfolioData,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const localSaved = await readFromLocalFile();
    return NextResponse.json(
      {
        success: true,
        mode: localSaved ? ("local-file" as StorageMode) : writeMode,
        hasSaved: Boolean(localSaved),
        data: localSaved ?? defaultPortfolioData,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/portfolio error:", err);
    return NextResponse.json(
      {
        success: false,
        mode: "default" as StorageMode,
        hasSaved: false,
        data: defaultPortfolioData,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PUT(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const cleaned = mergeWithDefaults(body?.data ?? body);
    const mode = detectWriteMode();

    if (mode === "kv") {
      await writeToKV(cleaned);
      return NextResponse.json({ success: true, mode, synced: true, data: cleaned });
    }

    if (mode === "supabase") {
      await writeToSupabase(cleaned);
      return NextResponse.json({ success: true, mode, synced: true, data: cleaned });
    }

    if (mode === "local-file") {
      await writeToLocalFile(cleaned);
      return NextResponse.json({ success: true, mode, synced: true, data: cleaned });
    }

    return NextResponse.json({
      success: true,
      mode: "default" as StorageMode,
      synced: false,
      message: "No cloud database configured on Vercel (saved in this browser only).",
      data: cleaned,
    });
  } catch (err) {
    console.error("PUT /api/portfolio error:", err);
    return NextResponse.json(
      { success: false, synced: false, message: "Failed to save portfolio data" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const mode = detectWriteMode();
    if (mode === "kv") await deleteFromKV();
    else if (mode === "supabase") await deleteFromSupabase();
    else if (mode === "local-file") await deleteLocalFile();
    return NextResponse.json({ success: true, mode, data: defaultPortfolioData });
  } catch (err) {
    console.error("DELETE /api/portfolio error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to reset portfolio data" },
      { status: 500 }
    );
  }
}
