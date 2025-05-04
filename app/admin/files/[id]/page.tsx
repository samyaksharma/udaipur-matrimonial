"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import { ArrowLeft, Trash2, ImageIcon, FileIcon } from "lucide-react"

const formatDate = (dateString: string) => {
  const date = new Date(dateString);

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  };

  return new Intl.DateTimeFormat('en-US', options).format(date);
};

interface FileItem {
  name: string;
  url: string;
  type: string;
  size?: number;
  lastModified?: string;
}

export default function AdminFilesPage() {
  const params = useParams()
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [files, setFiles] = React.useState<FileItem[]>([])
  const [isAdmin, setIsAdmin] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState<string | null>(null)

  React.useEffect(() => {
    const fetchUserFiles = async () => {
      try {
        setIsLoading(true)
        setError(null)

        try {
          const adminCheckResponse = await fetch('/api/auth/verify-admin', {
            credentials: 'include',
          })

          const adminData = await adminCheckResponse.json()

          if (!adminData.isAdmin) {
            setError('Unauthorized access. Please log in as an admin.')
            setTimeout(() => router.push('/login'), 2000)
            return
          }

          setIsAdmin(true)
        } catch (authError) {
          console.error('Error checking admin status:', authError)
          setError('Error verifying admin privileges. Please try logging in again.')
          setTimeout(() => router.push('/login'), 2000)
          return
        }

        const profileResponse = await fetch(`/api/profiles/${params.id}`, {
          credentials: 'include'
        })

        if (!profileResponse.ok) {
          throw new Error('Failed to fetch profile')
        }

        const profileData = await profileResponse.json()

        if (profileData.success) {
          const profile = profileData.profile
          let userFiles: FileItem[] = []

          if (profile.profile_picture_url) {
            userFiles.push({
              name: 'Profile Picture',
              url: profile.profile_picture_url,
              type: 'image',
              lastModified: profile.updatedAt
            })
          }

          try {
            const filesResponse = await fetch(`/api/profiles/${params.id}/files`, {
              credentials: 'include'
            });

            if (filesResponse.ok) {
              const filesData = await filesResponse.json();

              if (filesData.success && filesData.files) {
                userFiles = [];

                filesData.files.forEach((file: any) => {
                  const fileNameParts = file.name.split('__');
                  const category = fileNameParts.length > 1 ? fileNameParts[1] : 'unknown';

                  userFiles.push({
                    name: file.name,
                    url: file.url,
                    type: file.contentType?.startsWith('image/') ? 'image' : 'file',
                    size: file.metadata?.size,
                    lastModified: file.metadata?.lastModified || file.created_at
                  });
                });
              }
            }
          } catch (error) {
            console.error('Error fetching user files from storage:', error);
          }

          setFiles(userFiles)
        } else {
          setError(profileData.message || 'Failed to load profile')
        }
      } catch (error) {
        console.error('Error fetching user files:', error)
        setError('An error occurred while fetching user files')
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserFiles()
  }, [params.id, router])


  const handleDeleteFile = async (fileUrl: string) => {
    if (!isAdmin) return

    try {
      setIsDeleting(fileUrl)

      const fileName = fileUrl.split('/').pop();

      const response = await fetch(`/api/profiles/${params.id}/delete-file`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileName }),
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete file')
      }

      const responseData = await response.json()

      if (responseData.success) {
        toast.success('File deleted successfully')
        setFiles(files.filter(file => file.url !== fileUrl))
      } else {
        throw new Error(responseData.message || 'Failed to delete file')
      }
    } catch (error) {
      console.error('Error deleting file:', error)
      toast.error(error instanceof Error ? error.message : 'An error occurred while deleting the file')
    } finally {
      setIsDeleting(null)
    }
  }

  if (error) {
    return (
      <div className="container mx-auto py-10">
        <Toaster position="top-center" />
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-orange-700">Error</CardTitle>
            <CardDescription>
              {error}
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => router.push('/')} className="w-full">
              Return to Home
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-10 px-2">
      <Toaster position="top-center" />
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>User Files</CardTitle>
              <CardDescription>
                Manage files associated with this user profile
              </CardDescription>
            </div>
            <Button
              variant="outline"
              className="text-orange-700 border-orange-200"
              onClick={() => router.push(`/profile/${params.id}`)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to User
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Files List */}
          {isLoading ? (
            <div className="text-center py-8">
              <p>Loading files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No files found for this user.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {files.map((file, index) => (
                <Card key={index} className="overflow-hidden">
                  <div className="relative h-48 bg-slate-100">
                    {file.type === 'image' ? (
                      <Image
                        src={file.url}
                        alt={file.name}
                        fill
                        className="object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            const div = document.createElement('div');
                            div.className = 'flex items-center justify-center h-full w-full';
                            div.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><path d="M14.5 3.5C14.5 3.5 14.5 5.5 12 5.5C9.5 5.5 9.5 3.5 9.5 3.5H7.5L4.87 13.97C4.62 14.89 4.5 15.85 4.5 16.8V17.5C4.5 18.88 5.62 20 7 20H17C18.38 20 19.5 18.88 19.5 17.5V16.8C19.5 15.85 19.38 14.89 19.13 13.97L16.5 3.5H14.5Z"></path><line x1="13.75" y1="10" x2="10.25" y2="10"></line></svg>';
                            parent.appendChild(div);
                          }
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <FileIcon className="h-16 w-16 text-slate-300" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3">
                      <div>
                        <h3 className="font-medium break-words">{file.name}</h3>
                        <div className="text-xs text-muted-foreground md:text-xs sm:text-[10px] break-words">
                          {file.lastModified && (
                            <p className="break-normal">
                              Last modified: {formatDate(file.lastModified)}
                            </p>
                          )}
                          {file.size && (
                            <p>
                              Size: {(file.size / 1024).toFixed(2)} KB
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <Link href={file.url} target="_blank" rel="noopener noreferrer">
                            View
                          </Link>
                        </Button>

                        {isAdmin && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            onClick={() => handleDeleteFile(file.url)}
                            disabled={isDeleting === file.url}
                          >
                            {isDeleting === file.url ? (
                              <div className="h-3 w-3 rounded-full border-2 border-t-transparent animate-spin mr-1"></div>
                            ) : (
                              <Trash2 className="h-3 w-3 mr-1" />
                            )}
                            Delete
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6">
          <Button
            variant="outline"
            onClick={() => router.push(`/admin/edit/${params.id}`)}
          >
            Edit Profile
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/admin`)}
          >
            Back to Admin
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}