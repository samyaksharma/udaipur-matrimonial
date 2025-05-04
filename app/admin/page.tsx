"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Profile } from "@/db/schema"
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
import { InsertProfile } from "@/db/schema"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import { ProfileList } from "@/components/profile-list"
import { Upload, ImageIcon, Trash2 } from "lucide-react"

export default function AdminPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [profiles, setProfiles] = React.useState<Profile[]>([])
  const [showProfiles, setShowProfiles] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [isUploading, setIsUploading] = React.useState(false)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [uploadOption, setUploadOption] = React.useState<string>('url')

  React.useEffect(() => {
    const fetchProfiles = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/profiles?includeHidden=true', {
          credentials: 'include'
        });

        if (!response.ok) {
          throw new Error('Failed to fetch profiles');
        }

        const data = await response.json();
        if (data.success) {
          setProfiles(data.profiles);
        } else {
          console.error(data.message || 'Failed to load profiles');
        }
      } catch (error) {
        console.error('Error fetching profiles:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfiles();
  }, []);

  const [profileData, setProfileData] = React.useState<Partial<InsertProfile>>({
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

  const handleLogout = async () => {
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        router.push('/login')
      } else {
        toast.error("Failed to logout")
      }
    } catch (error) {
      console.error("Logout error:", error)
      toast.error("An error occurred during logout")
    } finally {
      setIsSubmitting(false)
    }
  }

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

  const resetForm = () => {
    setProfileData({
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
  }

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
        credentials: 'include',
      })

      const data = await response.json()

      if (response.ok && data.success) {
        toast.success("Profile created successfully!")

        fetchProfiles();

        resetForm()
      } else {
        toast.error(data.message || "Failed to create profile")
      }
    } catch (error) {
      console.error(error)
      toast.error("An error occurred while creating the profile")
    } finally {
      setIsSubmitting(false)
    }
  }

  const fetchProfiles = async () => {
    try {
      const response = await fetch('/api/profiles?includeHidden=true', {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profiles');
      }

      const data = await response.json();
      if (data.success) {
        setProfiles(data.profiles);
      } else {
        console.error(data.message || 'Failed to load profiles');
      }
    } catch (error) {
      console.error('Error fetching profiles:', error);
    }
  };

  return (
    <div className="container mx-auto py-10 px-2">
      <Toaster position="top-center" />

      <div className="flex justify-between items-center mb-4">
        <Button
          variant="outline"
          type="button"
          onClick={handleLogout}
          disabled={isSubmitting}
          className="text-muted-foreground"
        >
          {isSubmitting ? "Logging out..." : "Logout"}
        </Button>
        {!showProfiles && (
          <Button
            variant="outline"
            onClick={() => setShowProfiles(true)}
            className="border-orange-200 text-orange-700 hover:bg-orange-50"
          >
            Manage Profiles
          </Button>
        )}
      </div>

      {!showProfiles ? (
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>Add New Profile</CardTitle>
            <CardDescription>
              Create a new profile in the Udaipur Matrimonial database
            </CardDescription>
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
                                onClick={() => {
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

              <CardFooter className="flex justify-between px-0">
                <div className="flex gap-2">
                  <Button variant="outline" type="button" onClick={resetForm}>
                    Reset Form
                  </Button>
                </div>
                <Button type="submit" disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-700">
                  {isSubmitting ? "Creating Profile..." : "Create Profile"}
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div>
          {isLoading ? (
            <div className="text-center py-8">
              <p>Loading profiles...</p>
            </div>
          ) : (
            <ProfileList
              profiles={profiles}
              onBackClick={() => setShowProfiles(false)}
            />
          )}
        </div>
      )}
    </div>
  )
}