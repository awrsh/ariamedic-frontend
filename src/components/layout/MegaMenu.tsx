"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Grid3X3, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { megaMenuGroups, quickNavLinks } from "@/data/megaMenu";

interface MegaMenuProps {
  onNavigate?: () => void;
  variant?: "desktop" | "mobile";
}

export function MegaMenu({ onNavigate, variant = "desktop" }: MegaMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState(megaMenuGroups[0].id);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = megaMenuGroups.find((g) => g.id === activeGroup) ?? megaMenuGroups[0];

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openMenu = () => {
    cancelClose();
    setOpen(true);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (variant !== "desktop") return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        cancelClose();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [variant]);

  const handleLinkClick = () => {
    setOpen(false);
    onNavigate?.();
  };

  if (variant === "mobile") {
    return (
      <div className="space-y-0.5">
        <p className="px-3 pb-1 text-[11px] font-medium text-muted-foreground">دسته‌بندی کالاها</p>
        {megaMenuGroups.map((group) => (
          <details key={group.id} className="group/details">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
              {group.name}
              <ChevronDown className="size-4 transition-transform group-open/details:rotate-180" />
            </summary>
            <div className="space-y-0.5 px-2 pb-1">
              {group.subcategories.map((sub) => (
                <Link
                  key={sub.href + sub.name}
                  href={sub.href}
                  onClick={handleLinkClick}
                  className="block rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {sub.name}
                </Link>
              ))}
              <Link
                href={group.href}
                onClick={handleLinkClick}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-primary"
              >
                مشاهده همه
                <ArrowLeft className="size-3" />
              </Link>
            </div>
          </details>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative hidden lg:block"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => {
          cancelClose();
          setOpen((v) => !v);
        }}
        className={cn(
          "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
          open ? "bg-primary text-primary-foreground" : "bg-primary text-primary-foreground hover:bg-primary/90"
        )}
      >
        <Grid3X3 className="size-3.5" />
        دسته‌بندی کالاها
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full right-0 z-50 w-[min(92vw,760px)] pt-2"
          >
            <div className="overflow-hidden rounded-xl border border-border/50 bg-white shadow-xl shadow-black/8">
            <div className="flex min-h-[280px]">
              <div className="w-44 shrink-0 border-l border-border/40 bg-neutral-50/80 p-1.5">
                {megaMenuGroups.map((group) => (
                  <button
                    key={group.id}
                    onMouseEnter={() => setActiveGroup(group.id)}
                    onClick={() => setActiveGroup(group.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-right text-[13px] transition-colors",
                      activeGroup === group.id
                        ? "bg-white font-medium text-primary shadow-sm"
                        : "text-muted-foreground hover:bg-white/70 hover:text-foreground"
                    )}
                  >
                    {group.name}
                    <ChevronDown className="size-3 -rotate-90 opacity-40" />
                  </button>
                ))}
              </div>

              <div className="flex min-w-0 flex-1 flex-col p-4">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold">{active.name}</h3>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {active.description}
                    </p>
                  </div>
                  <Link
                    href={active.href}
                    onClick={handleLinkClick}
                    className="hidden shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline xl:inline-flex"
                  >
                    همه
                    <ArrowLeft className="size-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                  {active.subcategories.map((sub) => (
                    <Link
                      key={sub.href + sub.name}
                      href={sub.href}
                      onClick={handleLinkClick}
                      className="rounded-md px-2 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>

                <Link
                  href={active.href}
                  onClick={handleLinkClick}
                  className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-primary xl:hidden"
                >
                  مشاهده همه {active.name}
                  <ArrowLeft className="size-3.5" />
                </Link>
              </div>

              <Link
                href={active.href}
                onClick={handleLinkClick}
                className="relative hidden w-40 shrink-0 overflow-hidden xl:block"
              >
                <Image
                  src={active.image}
                  alt={active.name}
                  fill
                  className="object-cover transition-transform duration-500 hover:scale-105"
                  sizes="160px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                <span className="absolute bottom-2.5 right-2.5 left-2.5 text-[11px] font-medium text-white">
                  {active.name}
                </span>
              </Link>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function HeaderNavLinks({ className }: { className?: string }) {
  return (
    <nav className={cn("hidden items-center gap-0.5 xl:flex", className)}>
      {quickNavLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-md px-2 py-1 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
