"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, SlidersHorizontal, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FilterItem {
  value: string;
  label: string;
}

interface FilterConfig {
  materials: FilterItem[];
  colors: FilterItem[];
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function FilterCard({
  title,
  type,
  items,
  onAdd,
  onDelete,
  loading,
}: {
  title: string;
  type: "material" | "color";
  items: FilterItem[];
  onAdd: (type: "material" | "color", value: string, label: string) => Promise<void>;
  onDelete: (type: "material" | "color", value: string) => Promise<void>;
  loading: boolean;
}) {
  const [label, setLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [deletingValue, setDeletingValue] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const derivedValue = slugify(label);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !derivedValue) return;
    setError(null);
    setAdding(true);
    try {
      await onAdd(type, derivedValue, label.trim());
      setLabel("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (value: string) => {
    setDeletingValue(value);
    try {
      await onDelete(type, value);
    } finally {
      setDeletingValue(null);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-5">
      <div>
        <h2 className="font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      </div>

      {/* Items list */}
      <div className="space-y-2">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading…
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">No items yet.</p>
        ) : (
          items.map((item) => (
            <div
              key={item.value}
              className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2"
            >
              <div>
                <span className="text-sm font-medium text-foreground">{item.label}</span>
                <span className="ml-2 text-xs text-muted-foreground">({item.value})</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => handleDelete(item.value)}
                disabled={deletingValue === item.value}
                aria-label={`Delete ${item.label}`}
              >
                {deletingValue === item.value ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          ))
        )}
      </div>

      {/* Add form */}
      <form onSubmit={handleAdd} className="space-y-3 border-t border-border pt-4">
        <div className="space-y-1.5">
          <Label htmlFor={`label-${type}`}>Label</Label>
          <Input
            id={`label-${type}`}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={type === "material" ? "e.g. Velvet" : "e.g. Dark Green"}
            className="h-9 text-sm"
          />
          {label && (
            <p className="text-xs text-muted-foreground">
              ID: <code className="font-mono">{derivedValue || "—"}</code>
            </p>
          )}
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <Button
          type="submit"
          size="sm"
          className="w-full gap-1.5"
          disabled={!label.trim() || !derivedValue || adding}
        >
          {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          Add {title.slice(0, -1)}
        </Button>
      </form>
    </div>
  );
}

export default function FiltersPage() {
  const [config, setConfig] = useState<FilterConfig>({ materials: [], colors: [] });
  const [loading, setLoading] = useState(true);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/filters");
      const data = await res.json();
      setConfig({ materials: data.materials ?? [], colors: data.colors ?? [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleAdd = async (type: "material" | "color", value: string, label: string) => {
    const res = await fetch("/api/admin/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, value, label }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Failed to add");
    await fetchConfig();
  };

  const handleDelete = async (type: "material" | "color", value: string) => {
    await fetch("/api/admin/filters", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, value }),
    });
    await fetchConfig();
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-2xl font-bold tracking-tight">Filter Options</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage materials and colors available in product filters and the product editor.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <FilterCard
          title="Materials"
          type="material"
          items={config.materials}
          onAdd={handleAdd}
          onDelete={handleDelete}
          loading={loading}
        />
        <FilterCard
          title="Colors"
          type="color"
          items={config.colors}
          onAdd={handleAdd}
          onDelete={handleDelete}
          loading={loading}
        />
      </div>
    </div>
  );
}
