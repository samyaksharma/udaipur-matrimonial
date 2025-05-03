import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function Loading() {
  return (
    <div className="min-h-screen bg-orange-50">
      <div className="w-full h-1 bg-orange-600"></div>
      <div className="w-full h-3 bg-orange-500"></div>

      <div className="container mx-auto py-8 px-4">
        <div className="max-w-3xl mx-auto">
          <Skeleton className="h-4 w-32 mb-6" />
          <Card className="border border-orange-100 shadow-sm overflow-hidden">
            <div className="h-36 bg-orange-100">
              <Skeleton className="h-full w-full" />
            </div>
            <div className="flex justify-center -mt-12">
              <Skeleton className="h-24 w-24 rounded-full border-4 border-white" />
            </div>
            <div className="p-6 space-y-6">
              <div className="text-center">
                <Skeleton className="h-6 w-48 mx-auto mb-2" />
                <div className="flex justify-center gap-2">
                  <Skeleton className="h-4 w-16 rounded-full" />
                  <Skeleton className="h-4 w-20 rounded-full" />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-24 w-full rounded" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-24 w-full rounded" />
                </div>
              </div>

              <div className="space-y-3">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-32 w-full rounded" />
              </div>
            </div>
            
            <div className="border-t p-5 flex justify-center gap-3">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
            </div>
          </Card>
        </div>
      </div>

      <div className="w-full h-3 bg-orange-500 mt-10"></div>
      <div className="w-full h-1 bg-orange-600"></div>
    </div>
  )
}