import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"

export default function Loading() {
  return (
    <div className="min-h-screen bg-orange-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="w-full h-1 bg-orange-600 fixed top-0"></div>
      <div className="w-full h-3 bg-orange-500 fixed top-1"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Skeleton className="h-8 w-64 mx-auto mb-6" />
      </div>

      <Card className="sm:mx-auto sm:w-full sm:max-w-md shadow-md border-orange-100">
        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          
          <div className="space-y-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          
          <div className="space-y-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          
          <Skeleton className="h-10 w-full mt-6" />
        </div>
      </Card>
      
      <div className="w-full h-3 bg-orange-500 fixed bottom-1"></div>
      <div className="w-full h-1 bg-orange-600 fixed bottom-0"></div>
    </div>
  )
}