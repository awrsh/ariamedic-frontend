import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 h-8 w-48 animate-pulse rounded-xl bg-muted" />
      <ProductGridSkeleton count={8} />
    </div>
  );
}
