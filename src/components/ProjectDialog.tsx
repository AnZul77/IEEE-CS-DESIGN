"use client";

import { useEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { PortfolioProject } from "@/data/portfolio";

interface ProjectDialogProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export default function ProjectDialog({
  project,
  onClose,
  onPrev,
  onNext,
}: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  // Progressive enhancement fallback for browsers without closedby="any" (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="project-dialog-title"
      onClose={handleClose}
      className="m-auto w-[min(94vw,960px)] rounded-2xl bg-[#141414] text-white p-0 border border-white/10 shadow-2xl open:animate-in open:fade-in-0"
    >
      {project && (
        <div className="flex flex-col overflow-hidden">
          {/* Full Design Preview (scrollable for tall UI screens) */}
          <div className="relative max-h-[70vh] w-full overflow-y-auto bg-[#0b0b0b] border-b border-white/10">
            {/* Top badge & close */}
            <div className="sticky top-0 z-30 h-0 overflow-visible">
              <div className="flex items-center justify-between p-4 pointer-events-none">
                <span className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-black/75 backdrop-blur-md text-[#F8A519] border border-white/15">
                  <Sparkles className="w-3 h-3" />
                  {project.category}
                </span>
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  aria-label="Close project details"
                  autoFocus
                  className="pointer-events-auto w-9 h-9 rounded-full bg-black/75 hover:bg-white hover:text-black text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-auto block object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          {/* Minimal Footer Bar */}
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1
              id="project-dialog-title"
              className="text-xl sm:text-2xl font-black tracking-tight text-white"
            >
              {project.title}
            </h1>

            <div className="flex items-center gap-2 shrink-0">
              {onPrev && (
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous project"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>
              )}
              {onNext && (
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F5A623] hover:bg-[#dba120] text-black transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
