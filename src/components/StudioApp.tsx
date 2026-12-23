"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createBlockStyle } from "@/lib/styles";
import { createNewStandardBlock, STARTER_TEMPLATES } from "@/lib/templates";
import {
  BlockType,
  Breakpoint,
  ChromeBlockImport,
  CmsDatabase,
  Lang,
  SiteBlock,
  SiteState,
  TemplateId,
} from "@/lib/types";
import { CanvasStage } from "./CanvasStage";
import { LeftSidebar } from "./LeftSidebar";
import { MiniCmsView } from "./MiniCmsView";
import { RightInspector } from "./RightInspector";
import { TopBar } from "./TopBar";

interface StudioAppProps {
  initialSite: SiteState;
  initialCms: CmsDatabase;
  initialChromeImports: ChromeBlockImport[];
}

export function StudioApp({
  initialSite,
  initialCms,
  initialChromeImports,
}: StudioAppProps) {
  const [mode, setMode] = useState<"editor" | "cms">("editor");
  const [site, setSite] = useState<SiteState>(initialSite);
  const [cms, setCms] = useState<CmsDatabase>(initialCms);
  const [chromeImports, setChromeImports] =
    useState<ChromeBlockImport[]>(initialChromeImports);

  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");
  const [lang, setLang] = useState<Lang>("ru");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialSite.blocks[0]?.id ?? null
  );

  // Undo / Redo history
  const [past, setPast] = useState<SiteState[]>([]);
  const [future, setFuture] = useState<SiteState[]>([]);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "idle">("idle");
  const [isExporting, setIsExporting] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persistSite = useCallback((nextSite: SiteState) => {
    setSaveStatus("saving");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await fetch("/api/site", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nextSite),
        });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("idle");
      }
    }, 300);
  }, []);

  const commitSite = useCallback(
    (updater: (prev: SiteState) => SiteState) => {
      setSite((prev) => {
        const next = updater(prev);
        setPast((p) => [...p.slice(-39), prev]);
        setFuture([]);
        persistSite(next);
        return next;
      });
    },
    [persistSite]
  );

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setFuture((f) => [site, ...f]);
      setSite(previous);
      persistSite(previous);
      return p.slice(0, -1);
    });
  }, [persistSite, site]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p, site]);
      setSite(next);
      persistSite(next);
      return f.slice(1);
    });
  }, [persistSite, site]);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Shift+Z
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleSelectTemplate = (id: TemplateId) => {
    const tpl = STARTER_TEMPLATES[id];
    const clonedBlocks = structuredClone(tpl.blocks);
    commitSite(() => ({
      templateId: tpl.id,
      siteName: structuredClone(tpl.name),
      palette: structuredClone(tpl.palette),
      blocks: clonedBlocks,
      updatedAt: new Date().toISOString(),
    }));
    setSelectedBlockId(clonedBlocks[0]?.id ?? null);
  };

  const handleAddStandardBlock = (type: BlockType) => {
    const newBlock = createNewStandardBlock(type);
    commitSite((prev) => ({
      ...prev,
      blocks: [...prev.blocks, newBlock],
    }));
    setSelectedBlockId(newBlock.id);
  };

  const handleRefreshChromeImports = useCallback(async () => {
    try {
      const res = await fetch("/api/blocks/import");
      if (res.ok) {
        const data = (await res.json()) as { blocks: ChromeBlockImport[] };
        setChromeImports(data.blocks);
      }
    } catch {
      // ignore network error
    }
  }, []);

  const handleAddChromeBlock = (imp: ChromeBlockImport) => {
    const newBlock: SiteBlock = {
      id: `blk-chrome-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      type: "chrome",
      label: { ru: imp.name, uz: imp.name },
      style: createBlockStyle({ paddingTop: 40, paddingBottom: 40, paddingX: 24 }),
      content: {},
      chromeData: {
        importId: imp.id,
        name: imp.name,
        html: imp.html,
        css: imp.css,
        designPrompt: imp.designPrompt,
        sourceUrl: imp.sourceUrl,
        adaptPalette: false,
        fields: structuredClone(imp.fields),
      },
    };
    commitSite((prev) => ({
      ...prev,
      blocks: [...prev.blocks, newBlock],
    }));
    setSelectedBlockId(newBlock.id);
  };

  const handleDeleteChromeImport = async (id: string) => {
    const res = await fetch(`/api/blocks/import?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { blocks: ChromeBlockImport[] };
      setChromeImports(data.blocks);
    }
  };

  const handleMoveBlock = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= site.blocks.length || fromIndex === toIndex) return;
    commitSite((prev) => {
      const copy = [...prev.blocks];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return { ...prev, blocks: copy };
    });
  };

  const handleDuplicateBlock = (id: string) => {
    commitSite((prev) => {
      const idx = prev.blocks.findIndex((b) => b.id === id);
      if (idx === -1) return prev;
      const clone = structuredClone(prev.blocks[idx]);
      clone.id = `blk-copy-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      const next = [...prev.blocks];
      next.splice(idx + 1, 0, clone);
      setSelectedBlockId(clone.id);
      return { ...prev, blocks: next };
    });
  };

  const handleDeleteBlock = (id: string) => {
    commitSite((prev) => {
      const next = prev.blocks.filter((b) => b.id !== id);
      if (selectedBlockId === id) {
        setSelectedBlockId(next[0]?.id ?? null);
      }
      return { ...prev, blocks: next };
    });
  };

  const handleToggleHidden = (id: string) => {
    commitSite((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === id ? { ...b, hidden: !b.hidden } : b
      ),
    }));
  };

  const handleUpdateBlock = (updated: SiteBlock) => {
    commitSite((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === updated.id ? updated : b)),
    }));
  };

  const handleInlineEditText = (
    blockId: string,
    field: "eyebrow" | "heading" | "body" | "buttonText" | "copyright",
    value: string
  ) => {
    commitSite((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => {
        if (b.id !== blockId) return b;
        const current = b.content[field] ?? { ru: "", uz: "" };
        return {
          ...b,
          content: {
            ...b.content,
            [field]: { ...current, [lang]: value },
          },
        };
      }),
    }));
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site }),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `forma-site-${site.templateId}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const selectedBlock =
    site.blocks.find((b) => b.id === selectedBlockId) ?? site.blocks[0] ?? null;

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0E1013] text-[#F3F4F6]">
      <TopBar
        mode={mode}
        onModeChange={setMode}
        templateId={site.templateId}
        onSelectTemplate={handleSelectTemplate}
        breakpoint={breakpoint}
        onBreakpointChange={setBreakpoint}
        lang={lang}
        onLangChange={setLang}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onExportZip={handleExportZip}
        isExporting={isExporting}
        saveStatus={saveStatus}
      />

      {mode === "editor" ? (
        <div className="flex-1 min-h-0 flex overflow-hidden">
          <LeftSidebar
            blocks={site.blocks}
            selectedBlockId={selectedBlock?.id ?? null}
            onSelectBlock={setSelectedBlockId}
            onAddStandardBlock={handleAddStandardBlock}
            onToggleHidden={handleToggleHidden}
            chromeImports={chromeImports}
            onRefreshChromeImports={handleRefreshChromeImports}
            onAddChromeBlock={handleAddChromeBlock}
            onDeleteChromeImport={handleDeleteChromeImport}
            lang={lang}
          />
          <CanvasStage
            siteName={site.siteName}
            palette={site.palette}
            blocks={site.blocks}
            cms={cms}
            breakpoint={breakpoint}
            lang={lang}
            selectedBlockId={selectedBlock?.id ?? null}
            onSelectBlock={setSelectedBlockId}
            onMoveBlock={handleMoveBlock}
            onDuplicateBlock={handleDuplicateBlock}
            onDeleteBlock={handleDeleteBlock}
            onToggleHidden={handleToggleHidden}
            onInlineEditText={handleInlineEditText}
          />
          <RightInspector
            block={selectedBlock}
            breakpoint={breakpoint}
            onBreakpointChange={setBreakpoint}
            lang={lang}
            onUpdateBlock={handleUpdateBlock}
          />
        </div>
      ) : (
        <MiniCmsView cms={cms} lang={lang} onCmsChange={setCms} />
      )}
    </div>
  );
}
