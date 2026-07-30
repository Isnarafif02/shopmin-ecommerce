export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-square skeleton" />
      <div className="p-4 space-y-2.5">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="flex items-center justify-between pt-1">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-7 w-7 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

export function OrderCardSkeleton() {
  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton h-5 w-16 rounded-full" />
      </div>
      <div className="skeleton h-3 w-48 rounded" />
      <div className="flex items-center gap-3 pt-1">
        <div className="skeleton h-12 w-12 rounded-lg" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3 w-3/4 rounded" />
          <div className="skeleton h-3 w-1/2 rounded" />
        </div>
      </div>
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="grid md:grid-cols-2 gap-10">
      <div className="aspect-square skeleton rounded-2xl" />
      <div className="space-y-4 pt-2">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-7 w-3/4 rounded" />
        <div className="skeleton h-5 w-28 rounded" />
        <div className="skeleton h-px w-full rounded" />
        <div className="space-y-2">
          <div className="skeleton h-3 w-full rounded" />
          <div className="skeleton h-3 w-5/6 rounded" />
          <div className="skeleton h-3 w-4/6 rounded" />
        </div>
        <div className="skeleton h-11 w-full rounded-lg mt-4" />
      </div>
    </div>
  )
}
