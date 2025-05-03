import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"

export default function Loading() {
  return (
    <main className="min-h-screen bg-orange-50 font-sans antialiased text-stone-700">
      <div className="w-full h-1 bg-orange-600"></div>
      <div className="w-full h-3 bg-orange-500"></div>

      <div className="container mx-auto px-4 py-8">
        <header className="mb-6 text-center">
          <Skeleton className="h-10 w-64 mx-auto mb-2" />
          <div className="flex justify-center mb-3">
            <div className="w-20 h-0.5 bg-orange-200"></div>
          </div>
          <Skeleton className="h-4 w-72 mx-auto" />
        </header>

        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <Skeleton className="h-6 w-32" />

            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-20" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <Card key={index} className="overflow-hidden border border-orange-100 bg-white shadow-sm">
              <div className="relative h-48 bg-orange-50 rounded-t overflow-hidden">
                <Skeleton className="h-full w-full" />
              </div>
              <div className="p-4 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <div className="p-4 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
              <div className="p-4 border-t border-orange-100">
                <Skeleton className="h-4 w-28" />
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="w-full h-3 bg-orange-500 mt-10"></div>
      <div className="w-full h-1 bg-orange-600"></div>
    </main>
  )
}