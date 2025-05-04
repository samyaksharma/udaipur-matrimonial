"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { InsertProfile, Profile } from "@/db/schema"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import { ArrowLeft, Trash2, EyeOff, Upload, ImageIcon } from "lucide-react"

export default function EditProfilePage() {
  const router = useRouter()
  const params = useParams()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [isUploading, setIsUploading] = React.useState(false)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [uploadOption, setUploadOption] = React.useState<string>('url')

  const [profileData, setProfileData] = React.useState<Partial<Profile>>({
    name: "",
    age: undefined,
    sex: "",
    email: "",
    phone: "",
    profession: "",
    organization: "",
    designation: "",
    yearsOfExperience: undefined,
    city: "",
    state: "",
    country: "",
    highestQualification: "",
    institution: "",
    specialization: "",
    profile_picture_url: "",
    profile_picture_type: "",
    bio: "",
    interests: "",
    tags: "",
    isActive: true,
    isVerified: false,
  })

  React.useEffect(() => {
    const fetchProfile = async () => {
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
        } catch (authError) {
          console.error('Error checking admin status:', authError)
          setError('Error verifying admin privileges. Please try logging in again.')
          setTimeout(() => router.push('/login'), 2000)
          return
        }

        try {
          const profileId = params.id
          if (!profileId) {
            setError('Invalid profile ID')
            return
          }

          const response = await fetch(`/api/profiles/${profileId}`, {
            credentials: 'include'
          })

          if (response.status === 404) {
            setError('Profile not found')
            return
          }

          if (!response.ok) {
            throw new Error('Failed to fetch profile')
          }

          const data = await response.json()

          if (data.success) {
            setProfileData(data.profile)

            if (data.profile.profile_picture_type === 'upload') {
              setUploadOption('file')
            } else if (data.profile.profile_picture_type === 'url') {
              setUploadOption('url')
            } else {
              setUploadOption('url')
            }
          } else {
            setError(data.message || 'Failed to load profile')
          }
        } catch (profileError) {
          console.error('Error fetching profile:', profileError)
          setError('An error occurred while fetching the profile')
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [params.id, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setProfileData(prev => ({ ...prev, [name]: value }))
  }

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfileData(prev => ({ ...prev, [name]: value ? parseInt(value) : undefined }))
  }

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setProfileData(prev => ({ ...prev, [name]: checked }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setProfileData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first")
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      if (profileData.id) {
        formData.append("profileId", profileData.id.toString())
      }

      const response = await fetch("/api/profiles/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to upload image")
      }

      const data = await response.json()

      if (data.success) {
        setProfileData(prev => ({
          ...prev,
          profile_picture_url: data.url,
          profile_picture_type: 'upload'
        }))

        setSelectedFile(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
        toast.success("Image uploaded successfully")
      } else {
        throw new Error(data.message || "Failed to upload image")
      }
    } catch (error) {
      console.error("Error uploading image:", error)
      toast.error(error instanceof Error ? error.message : "An error occurred while uploading the image")
    } finally {
      setIsUploading(false)
    }
  }

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const profileId = params.id
      if (!profileId) {
        toast.error("Invalid profile ID")
        setIsSubmitting(false)
        return
      }


      const dataToSend = { ...profileData }

      Object.keys(dataToSend).forEach(key => {
        if (dataToSend[key as keyof typeof dataToSend] === undefined) {
          delete dataToSend[key as keyof typeof dataToSend]
        }
      })

      const response = await fetch(`/api/profiles/${profileId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
        credentials: 'include',
      })

      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Unauthorized. Please log in as an admin.")
          setTimeout(() => router.push('/login'), 1500)
          return
        }

        const errorData = await response.json()
        throw new Error(errorData.message || "Server error")
      }

      const data = await response.json()

      if (data.success) {
        toast.success("Profile updated successfully!")

        setTimeout(() => router.push(`/profile/${profileId}`), 1500)
      } else {
        toast.error(data.message || "Failed to update profile")
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      toast.error(error instanceof Error ? error.message : "An error occurred while updating the profile")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push(`/profile/${params.id}`)
  }

  const handleDeleteProfile = async () => {
    setIsSubmitting(true)

    try {
      const profileId = params.id
      if (!profileId) {
        toast.error("Invalid profile ID")
        setIsSubmitting(false)
        return
      }

      const response = await fetch(`/api/profiles/${profileId}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Unauthorized. Please log in as an admin.")
          setTimeout(() => router.push('/login'), 1500)
          return
        }

        const errorData = await response.json()
        throw new Error(errorData.message || "Server error")
      }

      const data = await response.json()

      if (data.success) {
        toast.success("Profile deleted successfully!")
        setTimeout(() => router.push('/admin'), 1500)
      } else {
        toast.error(data.message || "Failed to delete profile")
      }
    } catch (error) {
      console.error("Error deleting profile:", error)
      toast.error(error instanceof Error ? error.message : "An error occurred while deleting the profile")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleVisibility = async () => {
    const newActiveState = !profileData.isActive
    handleCheckboxChange("isActive", newActiveState)

    try {
      setIsSubmitting(true)

      const profileId = params.id
      if (!profileId) {
        toast.error("Invalid profile ID")
        return
      }

      const updateData = {
        id: profileData.id,
        isActive: newActiveState
      }

      const response = await fetch(`/api/profiles/${profileId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
        credentials: 'include',
      })

      if (!response.ok) {
        handleCheckboxChange("isActive", !newActiveState)

        if (response.status === 401) {
          toast.error("Unauthorized. Please log in as an admin.")
          return
        }

        const errorData = await response.json()
        throw new Error(errorData.message || "Server error")
      }

      const data = await response.json()

      if (data.success) {
        toast.success(`Profile ${newActiveState ? 'visible' : 'hidden'} to users`)
      } else {
        handleCheckboxChange("isActive", !newActiveState)
        toast.error(data.message || "Failed to update profile visibility")
      }
    } catch (error) {
      handleCheckboxChange("isActive", !newActiveState)
      console.error("Error updating visibility:", error)
      toast.error(error instanceof Error ? error.message : "An error occurred while updating visibility")
    } finally {
      setIsSubmitting(false)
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

  if (isLoading) {
    return (
      <div className="container mx-auto py-10">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <div className="h-6 w-48 bg-orange-100 rounded animate-pulse"></div>
            <div className="h-4 w-64 bg-orange-50 rounded animate-pulse mt-2"></div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-5 w-32 bg-orange-100 rounded animate-pulse"></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array(2).fill(0).map((_, j) => (
                      <div key={j} className="h-10 w-full bg-orange-50 rounded animate-pulse"></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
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
              <CardTitle>Edit Profile: {profileData.name}</CardTitle>
              <CardDescription className="hidden md:block">
                Update profile details for the Udaipur Matrimonial database
              </CardDescription>
            </div>
            <Button
              variant="outline"
              className="text-orange-700 border-orange-200"
              onClick={() => router.push(`/profile/${params.id}`)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Profile
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit} className="space-y-8">
            <div className="space-y-6">
              {/* Basic Details */}
              <div>
                <h3 className="text-lg font-medium">Basic Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="name" className="flex items-center">
                      Name <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Full name"
                      value={profileData.name || ""}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="age" className="flex items-center">
                      Age <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      id="age"
                      name="age"
                      type="number"
                      placeholder="Age"
                      value={profileData.age || ""}
                      onChange={handleNumberChange}
                      min={18}
                      required
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="sex" className="flex items-center">
                      Gender <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Select
                      value={profileData.sex || ""}
                      onValueChange={(value) => handleSelectChange("sex", value)}
                      required
                    >
                      <SelectTrigger id="sex">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="email" className="flex items-center">
                      Email <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="email@example.com"
                      value={profileData.email || ""}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      placeholder="Phone number"
                      value={profileData.phone || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* Professional Details */}
              <div>
                <h3 className="text-lg font-medium">Professional Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="profession">Profession</Label>
                    <Input
                      id="profession"
                      name="profession"
                      placeholder="Profession"
                      value={profileData.profession || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="organization">Organization</Label>
                    <Input
                      id="organization"
                      name="organization"
                      placeholder="Organization"
                      value={profileData.organization || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      name="designation"
                      placeholder="Designation"
                      value={profileData.designation || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="yearsOfExperience">Years of Experience</Label>
                    <Input
                      id="yearsOfExperience"
                      name="yearsOfExperience"
                      type="number"
                      placeholder="Years of experience"
                      value={profileData.yearsOfExperience || ""}
                      onChange={handleNumberChange}
                    />
                  </div>
                </div>
              </div>

              {/* Location Details */}
              <div>
                <h3 className="text-lg font-medium">Location Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      placeholder="City"
                      value={profileData.city || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      name="state"
                      placeholder="State"
                      value={profileData.state || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      name="country"
                      placeholder="Country"
                      value={profileData.country || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* Academic Background */}
              <div>
                <h3 className="text-lg font-medium">Academic Background</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="highestQualification">Highest Qualification</Label>
                    <Input
                      id="highestQualification"
                      name="highestQualification"
                      placeholder="Highest qualification"
                      value={profileData.highestQualification || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="institution">Institution</Label>
                    <Input
                      id="institution"
                      name="institution"
                      placeholder="Institution"
                      value={profileData.institution || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="specialization">Specialization</Label>
                    <Input
                      id="specialization"
                      name="specialization"
                      placeholder="Specialization"
                      value={profileData.specialization || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <h3 className="text-lg font-medium">Additional Information</h3>
                <div className="grid grid-cols-1 gap-4 mt-4">
                  <div className="flex flex-col space-y-1.5">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="profile_picture_url">Profile Picture</Label>

                      {/* Toggle between URL and file upload */}
                      <div className="flex items-center bg-orange-50 rounded-lg p-1">
                        <Button
                          type="button"
                          size="sm"
                          variant={uploadOption.toString() === 'url' ? 'default' : 'ghost'}
                          className={uploadOption.toString() === 'url' ? 'bg-orange-600 text-white hover:bg-orange-700' : 'text-orange-700 hover:bg-orange-100'}
                          onClick={() => {
                            setUploadOption('url');
                            setProfileData(prev => ({ ...prev, profile_picture_type: 'url' }));
                          }}
                        >
                          URL
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={uploadOption.toString() === 'file' ? 'default' : 'ghost'}
                          className={uploadOption.toString() === 'file' ? 'bg-orange-600 text-white hover:bg-orange-700' : 'text-orange-700 hover:bg-orange-100'}
                          onClick={() => {
                            setUploadOption('file');
                            setProfileData(prev => ({ ...prev, profile_picture_type: 'upload' }));
                          }}
                        >
                          Upload Image
                        </Button>
                      </div>
                    </div>

                    {/* Profile image preview */}
                    {profileData.profile_picture_url && (
                      <div className="mb-2 relative w-32 h-32 border rounded overflow-hidden">
                        {profileData.profile_picture_url.startsWith('http') ? (
                          <Image
                            src={profileData.profile_picture_url}
                            alt="Profile preview"
                            fill
                            style={{ objectFit: 'cover' }}
                            className="rounded"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                            <ImageIcon className="h-10 w-10" />
                          </div>
                        )}
                      </div>
                    )}

                    {uploadOption.toString() === 'url' ? (
                      /* URL input option */
                      <div className="flex flex-col space-y-1.5">
                        <Input
                          id="profile_picture_url"
                          name="profile_picture_url"
                          placeholder="Enter image URL"
                          value={profileData.profile_picture_url || ""}
                          onChange={handleInputChange}
                          disabled={uploadOption.toString() === 'file'}
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter a direct link to an image file (JPG, PNG, etc.)
                        </p>
                      </div>
                    ) : (
                      /* File upload option */
                      <div className="flex flex-col space-y-2">
                        <div className="flex items-center gap-2">
                          <Input
                            ref={fileInputRef}
                            id="profile_picture_file"
                            type="file"
                            accept="image/jpeg,image/png,image/gif,image/webp"
                            className="flex-1"
                            onChange={handleFileChange}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="whitespace-nowrap border-orange-200 text-orange-700 hover:bg-orange-50"
                            onClick={handleFileUpload}
                            disabled={isUploading || !selectedFile}
                          >
                            {isUploading ? (
                              <div className="flex items-center gap-1">
                                <div className="h-3 w-3 rounded-full border-2 border-t-transparent animate-spin"></div>
                                <span>Uploading...</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <Upload className="h-4 w-4" />
                                <span>Upload</span>
                              </div>
                            )}
                          </Button>
                        </div>
                        <div className="flex justify-between">
                          <p className="text-xs text-muted-foreground">
                            JPEG, PNG, GIF or WebP (max. 5MB)
                          </p>
                          {profileData.profile_picture_url && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                              onClick={async () => {
                                if (profileData.profile_picture_type === 'upload' && profileData.id && profileData.profile_picture_url) {
                                  try {
                                    const fileName = profileData.profile_picture_url.split('/').pop();

                                    const response = await fetch(`/api/profiles/${profileData.id}/delete-file`, {
                                      method: 'DELETE',
                                      headers: {
                                        'Content-Type': 'application/json',
                                      },
                                      body: JSON.stringify({ fileName }),
                                      credentials: 'include',
                                    });

                                    if (!response.ok) {
                                      const errorData = await response.json();
                                      toast.error(errorData.message || "Failed to delete image");
                                      return;
                                    }
                                  } catch (error) {
                                    console.error("Error deleting image:", error);
                                    toast.error("An error occurred while deleting the image");
                                    return;
                                  }
                                }

                                setProfileData(prev => ({
                                  ...prev,
                                  profile_picture_url: "",
                                  profile_picture_type: ""
                                }));
                                toast.success("Photo removed");
                              }}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete Photo
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      placeholder="Short biography"
                      value={profileData.bio || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="interests">Interests</Label>
                    <Textarea
                      id="interests"
                      name="interests"
                      placeholder="Personal interests"
                      value={profileData.interests || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="tags">Tags</Label>
                    <Input
                      id="tags"
                      name="tags"
                      placeholder="Comma-separated tags"
                      value={profileData.tags || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* System Fields */}
              <div>
                <h3 className="text-lg font-medium">System Fields</h3>
                <div className="flex flex-col space-y-4 mt-4">
                  <div className="flex items-start space-x-3 space-y-0 rounded-md border p-4">
                    <Checkbox
                      id="isActive"
                      checked={profileData.isActive === true}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange("isActive", checked === true)
                      }
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="isActive">Active Profile</Label>
                      <p className="text-sm text-muted-foreground">
                        This profile will be visible to users
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 space-y-0 rounded-md border p-4">
                    <Checkbox
                      id="isVerified"
                      checked={profileData.isVerified === true}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange("isVerified", checked === true)
                      }
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="isVerified">Verified Profile</Label>
                      <p className="text-sm text-muted-foreground">
                        This profile has been verified by an admin
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <CardFooter className="flex justify-between px-0 pt-6 border-t flex-wrap">
              <div className="flex gap-2 flex-wrap pb-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>

                <Button
                  variant="outline"
                  type="button"
                  className="border-orange-200 text-orange-700 hover:bg-orange-50"
                  onClick={handleToggleVisibility}
                  disabled={isSubmitting}
                >
                  <EyeOff className="mr-2 h-4 w-4" />
                  {profileData.isActive ? "Hide Profile" : "Show Profile"}
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="border-red-200 text-red-700 hover:bg-red-50"
                      disabled={isSubmitting}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the profile for {profileData.name}.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeleteProfile}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              <Button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Updating..." : "Update Profile"}
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}