"use client";

import { motion } from "framer-motion";
import {
  Truck,
  ShieldCheck,
  Headphones,
  CreditCard,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import { trustFeatures } from "@/data/user";
import { useReducedMotion } from "@/lib/hooks";

const iconMap: Record<string, LucideIcon> = {
  Truck,
  ShieldCheck,
  Headphones,
  CreditCard,
  RotateCcw,
};

export function TrustSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="py-10 md:py-16">
      <div className="container mx-auto px-4">
        <h2 className="mb-6 text-center text-lg font-bold md:mb-10 md:text-2xl">
          چرا آریا مدیکال؟
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5 md:gap-6">
          {trustFeatures.map((feature, i) => {
            const Icon = iconMap[feature.icon] ?? ShieldCheck;
            return (
              <motion.div
                key={feature.id}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={reducedMotion ? undefined : { y: -4 }}
                className="flex flex-col items-center rounded-2xl border border-border/50 bg-card p-4 text-center md:p-6"
              >
                <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-6" />
                </div>
                <h3 className="mb-1 text-sm font-semibold">{feature.title}</h3>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
