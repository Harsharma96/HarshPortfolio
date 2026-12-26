"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, ChevronsUpDown, Plus, Trash2 } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import {
  createProjectItem,
  type PortfolioData,
  type ProjectItem,
  type ProjectVisual,
} from "@/data/portfolioDefaults";

type ProjectSection = PortfolioData["project"];

const inputCls =
  "mt-1.5 w-full rounded-xl border border-border bg-secondary/50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-foreground";
const labelCls = "block text-xs font-bold uppercase tracking-wider text-muted-foreground";
const VISUAL_OPTIONS: { id: ProjectVisual; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "dashboard", label: "Dashboard" },
  { id: "modules", label: "Modules" },
  { id: "mobile", label: "Mobile app" },
  { id: "landing", label: "Landing page" },
];

export function ProjectsEditor({
  value,
  onChange,
}: {
  value: ProjectSection;
  onChange: (next: ProjectSection) => void;
}) {
  const { syncMode } = usePortfolio();
  const [openId, setOpenId] = useState<string | null>(value.items[0]?.id ?? null);

  const setItems = (items: ProjectItem[]) => onChange({ ...value, items });

  const updateItem = (id: string, patch: Partial<ProjectItem>) =>
    setItems(value.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const addProject = () => {
    const item = createProjectItem({ title: `Project ${value.items.length + 1}` });
    setItems([...value.items, item]);
    setOpenId(item.id);
    toast.success("New project added — fill in the details and click Save.");
  };

  const removeProject = (id: string, title: string) => {
    if (!window.confirm(`Delete project "${title}"?`)) return;
    setItems(value.items.filter((it) => it.id !== id));
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= value.items.length) return;
    const next = [...value.items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
  };

  return (
    <div className="space-y-6">
      {/* Section meta */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-tight">
              Projects ({value.items.length})
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Each project becomes a sticky card that stacks on scroll. Order here = order on the
              site.
            </p>
            <p
              className={`mt-2 rounded-xl border px-3 py-2 text-[11px] ${
                syncMode === "kv" || syncMode === "supabase" || syncMode === "local-file"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              }`}
            >
              {syncMode === "kv" || syncMode === "supabase"
                ? "Connected: changes saved here sync live to mobile & desktop for all visitors."
                : syncMode === "local-file"
                  ? "Connected to local server file (/api/portfolio). Add KV or Supabase env vars on Vercel for live cloud sync."
                  : "Browser storage mode. Add Upstash/Vercel KV or Supabase env vars on Vercel to sync mobile & desktop live."}
            </p>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> Add Project
          </button>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Section Kicker</label>
            <input
              type="text"
              value={value.kicker}
              onChange={(e) => onChange({ ...value, kicker: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Section Heading</label>
            <input
              type="text"
              value={value.heading}
              onChange={(e) => onChange({ ...value, heading: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {value.items.length === 0 && (
        <div className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No projects yet. Click <strong>Add Project</strong> to create your first one.
        </div>
      )}

      {value.items.map((item, index) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="rounded-3xl border border-border bg-card">
            <div className="flex items-center gap-3 p-4 sm:px-6">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="font-[family-name:var(--font-display)] text-2xl font-bold text-muted-foreground tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold uppercase tracking-wide">
                    {item.title || "Untitled"}
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {item.subtitle}
                  </span>
                </span>
                <ChevronsUpDown
                  className={`ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <IconBtn title="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                  <ChevronUp className="h-4 w-4" />
                </IconBtn>
                <IconBtn
                  title="Move down"
                  disabled={index === value.items.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ChevronDown className="h-4 w-4" />
                </IconBtn>
                <IconBtn
                  title="Delete project"
                  danger
                  onClick={() => removeProject(item.id, item.title)}
                >
                  <Trash2 className="h-4 w-4" />
                </IconBtn>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <ProjectFields item={item} onChange={(patch) => updateItem(item.id, patch)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {value.items.length > 0 && (
        <button
          type="button"
          onClick={addProject}
          className="flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-border py-5 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:border-foreground/40 hover:text-foreground"
        >
          <Plus className="h-4 w-4" /> Add another project
        </button>
      )}
    </div>
  );
}

function ProjectFields({
  item,
  onChange,
}: {
  item: ProjectItem;
  onChange: (patch: Partial<ProjectItem>) => void;
}) {
  const [techDraft, setTechDraft] = useState(item.tech.join(", "));

  const setStep = (idx: number, patch: Partial<ProjectItem["steps"][number]>) => {
    const steps = [...item.steps];
    steps[idx] = { ...steps[idx], ...patch };
    onChange({ steps });
  };

  const renumber = (steps: ProjectItem["steps"]) =>
    steps.map((s, i) => ({ ...s, n: String(i + 1).padStart(2, "0") }));

  return (
    <div className="border-t border-border p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Project Title</label>
          <input
            type="text"
            value={item.title}
            onChange={(e) => onChange({ title: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Subtitle / Category</label>
          <input
            type="text"
            value={item.subtitle}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Live Demo URL</label>
          <input
            type="url"
            placeholder="https://..."
            value={item.liveUrl}
            onChange={(e) => onChange({ liveUrl: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>GitHub Repository URL</label>
          <input
            type="url"
            placeholder="https://github.com/..."
            value={item.githubUrl}
            onChange={(e) => onChange({ githubUrl: e.target.value })}
            className={inputCls}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Description</label>
          <textarea
            rows={4}
            value={item.description}
            onChange={(e) => onChange({ description: e.target.value })}
            className={`${inputCls} leading-relaxed`}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Tech Stack (comma separated)</label>
          <input
            type="text"
            placeholder="Next.js, .NET, MySQL"
            value={techDraft}
            onChange={(e) => {
              setTechDraft(e.target.value);
              onChange({
                tech: e.target.value
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean),
              });
            }}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Your Role</label>
          <input
            type="text"
            placeholder="UI/UX + Frontend · Solo"
            value={item.role}
            onChange={(e) => onChange({ role: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Card Illustration</label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {VISUAL_OPTIONS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onChange({ visual: v.id })}
                className={`rounded-lg border px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  item.visual === v.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="mt-8 border-t border-border pt-6">
        <div className="flex items-center justify-between">
          <label className={labelCls}>Roadmap Steps ({item.steps.length})</label>
          <button
            type="button"
            onClick={() =>
              onChange({ steps: renumber([...item.steps, { n: "", title: "New Step", text: "" }]) })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            <Plus className="h-3 w-3" /> Add Step
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {item.steps.map((st, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-2xl border border-border bg-secondary/40 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-display)] text-lg font-bold text-muted-foreground">
                  {st.n}
                </span>
                <button
                  type="button"
                  title="Delete step"
                  onClick={() =>
                    onChange({ steps: renumber(item.steps.filter((_, j) => j !== idx)) })
                  }
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={st.title}
                onChange={(e) => setStep(idx, { title: e.target.value })}
                className="w-full rounded-lg border border-border bg-card p-1.5 text-xs font-bold uppercase tracking-wide outline-none"
              />
              <textarea
                rows={2}
                value={st.text}
                onChange={(e) => setStep(idx, { text: e.target.value })}
                className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-muted-foreground outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  title,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground transition-colors disabled:opacity-30 ${
        danger
          ? "hover:border-destructive hover:text-destructive"
          : "hover:text-foreground hover:bg-secondary"
      }`}
    >
      {children}
    </button>
  );
}
