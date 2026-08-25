"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/hooks";

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function BottomSheet({ open, onOpenChange, title, children, className }: BottomSheetProps) {
  const reducedMotion = useReducedMotion();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0 }}
                className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={reducedMotion ? false : { y: "100%" }}
                animate={{ y: 0 }}
                exit={reducedMotion ? undefined : { y: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className={cn(
                  "fixed inset-x-0 bottom-0 z-[70] flex max-h-[min(90vh,100dvh)] flex-col overflow-hidden rounded-t-3xl bg-background shadow-2xl",
                  "pb-[env(safe-area-inset-bottom)]",
                  className
                )}
              >
                <div className="flex shrink-0 justify-center pt-3 pb-2">
                  <div className="h-1 w-10 rounded-full bg-muted-foreground/20" />
                </div>
                {title && (
                  <div className="flex shrink-0 items-center justify-between border-b border-border px-4 pb-3">
                    <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        className="rounded-lg p-2 hover:bg-muted"
                        aria-label="بستن"
                      >
                        <X className="size-5" />
                      </button>
                    </Dialog.Close>
                  </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
                  {children}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ open, onOpenChange, title, children, className }: ModalProps) {
  const reducedMotion = useReducedMotion();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0 }}
                className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
                className={cn(
                  "fixed top-1/2 left-1/2 z-[70] flex max-h-[min(90vh,100dvh)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-background shadow-2xl",
                  className
                )}
              >
                {title && (
                  <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
                    <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
                    <Dialog.Close asChild>
                      <button className="rounded-lg p-2 hover:bg-muted" aria-label="بستن">
                        <X className="size-5" />
                      </button>
                    </Dialog.Close>
                  </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6">
                  {children}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
