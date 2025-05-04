"use client"

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Profile } from '@/db/schema'
import { useParams, useRouter } from 'next/navigation'
import {
  User,
  MapPin,
  Briefcase,
  GraduationCap,
  Phone,
  Mail,
  Info,
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Heart,
  Building,
  Pencil,
  FileIcon
} from 'lucide-react'

import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

export default function ProfileDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true)

        const response = await fetch(`/api/profiles/${params.id}`, {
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
          setProfile(data.profile)
        } else {
          setError(data.message || 'Failed to load profile')
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
        setError('An error occurred while fetching the profile')
      } finally {
        setIsLoading(false)
      }
    }

    const checkAdminStatus = async () => {
      try {
        const response = await fetch('/api/auth/verify-admin', {
          method: 'GET',
          credentials: 'include',
        })

        if (response.ok) {
          const data = await response.json()
          setIsAdmin(data.isAdmin === true)
        } else {
          setIsAdmin(false)
        }
      } catch (error) {
        console.error('Error verifying admin status:', error)
        setIsAdmin(false)
      }
    }

    if (params.id) {
      fetchProfile()
      checkAdminStatus()
    }
  }, [params.id])

  const formatDate = (dateString?: string | Date) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(date)
    } catch (error) {
      return ''
    }
  }

  if (isLoading) {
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
            </Card>
          </div>
        </div>

        <div className="w-full h-3 bg-orange-500 mt-10"></div>
        <div className="w-full h-1 bg-orange-600"></div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-orange-50">
        <div className="w-full h-1 bg-orange-600"></div>
        <div className="w-full h-3 bg-orange-500"></div>

        <div className="container mx-auto py-12 px-4">
          <Card className="max-w-md mx-auto border border-orange-100 bg-white shadow-sm">
            <div className="p-6 text-center">
              <div className="mb-6">
                <div className="flex justify-center">
                  <div className="h-16 w-16 rounded-full bg-orange-100 flex items-center justify-center">
                    <Info className="h-8 w-8 text-orange-500" />
                  </div>
                </div>
                <h2 className="text-xl font-medium text-orange-700 mt-4">Profile Not Found</h2>
              </div>
              <p className="mb-6 text-stone-600">{error || 'The profile you\'re looking for may have been removed or is unavailable.'}</p>
              <Button
                onClick={() => router.push('/')}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                Return to Home
              </Button>
            </div>
          </Card>
        </div>

        <div className="w-full h-3 bg-orange-500 mt-10"></div>
        <div className="w-full h-1 bg-orange-600"></div>
      </div>
    )
  }

  const location = [profile.city, profile.state, profile.country]
    .filter(Boolean)
    .join(', ');

  const sections = [];

  const professionalDetails = [];
  if (profile.profession) {
    professionalDetails.push({
      label: "Profession",
      value: profile.profession
    });
  }
  if (profile.organization) {
    professionalDetails.push({
      label: "Organization",
      value: profile.organization
    });
  }
  if (profile.designation) {
    professionalDetails.push({
      label: "Designation",
      value: profile.designation
    });
  }
  if (profile.yearsOfExperience !== undefined && profile.yearsOfExperience !== null) {
    professionalDetails.push({
      label: "Experience",
      value: `${profile.yearsOfExperience} years`
    });
  }

  if (professionalDetails.length > 0) {
    sections.push({
      title: "Professional Details",
      icon: <Briefcase className="h-5 w-5 text-orange-600" />,
      items: professionalDetails
    });
  }

  const academicDetails = [];
  if (profile.highestQualification) {
    academicDetails.push({
      label: "Qualification",
      value: profile.highestQualification
    });
  }
  if (profile.institution) {
    academicDetails.push({
      label: "Institution",
      value: profile.institution
    });
  }
  if (profile.specialization) {
    academicDetails.push({
      label: "Specialization",
      value: profile.specialization
    });
  }

  if (academicDetails.length > 0) {
    sections.push({
      title: "Academic Background",
      icon: <GraduationCap className="h-5 w-5 text-orange-600" />,
      items: academicDetails
    });
  }

  const contactDetails = [];
  if (profile.email) {
    contactDetails.push({
      label: "Email",
      icon: <Mail className="h-4 w-4 text-orange-600" />,
      value: profile.email
    });
  }
  if (profile.phone) {
    contactDetails.push({
      label: "Phone",
      icon: <Phone className="h-4 w-4 text-orange-600" />,
      value: profile.phone
    });
  }

  if (contactDetails.length > 0) {
    sections.push({
      title: "Contact Information",
      icon: <Phone className="h-5 w-5 text-orange-600" />,
      items: contactDetails
    });
  }

  const metaDetails = [];

  if (profile.age) {
    metaDetails.push({
      label: `${profile.age} years`
    });
  }

  if (profile.sex) {
    metaDetails.push({
      label: profile.sex.charAt(0).toUpperCase() + profile.sex.slice(1)
    });
  }

  if (location) {
    metaDetails.push({
      icon: <MapPin className="h-3 w-3" />,
      label: location
    });
  }

  return (
    <main className="min-h-screen bg-orange-50 font-sans antialiased text-stone-700">
      <div className="w-full h-1 bg-orange-600"></div>
      <div className="w-full h-3 bg-orange-500"></div>

      <div className="container mx-auto py-8 px-4">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center text-orange-700 hover:text-orange-800 mb-6 text-sm font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            Back to Profiles
          </Link>

          <Card className="border border-orange-100 shadow-sm overflow-hidden">
            {/* Profile Header */}
            <div className="relative h-36 bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600">
              {profile.isVerified && (
                <div className="absolute top-3 right-3 z-10">
                  <Badge className="bg-white text-orange-700 border-none shadow-sm">
                    <BadgeCheck className="h-3 w-3 mr-1" />
                    <span className="text-xs">Verified</span>
                  </Badge>
                </div>
              )}
            </div>

            <CardContent className="relative pt-12 pb-0 px-0">
              {/* Profile Photo */}
              <div className="absolute -top-16 left-1/2 transform -translate-x-1/2">
                <div className="relative h-28 w-28 rounded-full border-4 border-white overflow-hidden shadow-sm bg-white">
                  {profile.profile_picture_url ? (
                    <Image
                      src={profile.profile_picture_url}
                      alt={profile.name || 'Profile picture'}
                      fill
                      className="object-cover rounded-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full w-full rounded-full bg-orange-100">
                      <User className="h-14 w-14 text-orange-600" />
                    </div>
                  )}
                </div>
              </div>

              {/* Profile Info */}
              <div className="pt-4 px-6">
                <div className="mb-5 text-center">
                  <h1 className="text-xl font-serif font-bold text-orange-700 tracking-tight">{profile.name}</h1>

                  {metaDetails.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2 mt-2">
                      {metaDetails.map((detail, idx) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="bg-orange-50 border-orange-200 text-stone-600 px-2 py-0.5 text-xs"
                        >
                          {detail.icon && <span className="mr-1">{detail.icon}</span>}
                          {detail.label}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <Separator className="my-5" />

                {/* Info Sections */}
                <div className="space-y-6">
                  {/* Main sections in a 2-column grid */}
                  {sections.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {sections.map((section, idx) => (
                        <div key={idx} className="space-y-3">
                          <div className="flex items-center">
                            <div className="mr-2">
                              {section.icon}
                            </div>
                            <h2 className="text-base font-serif font-semibold text-stone-800">
                              {section.title}
                            </h2>
                          </div>

                          <div className="bg-white p-3 rounded-md border border-orange-100">
                            <div className="space-y-2">
                              {section.items.map((item, itemIdx) => (
                                <div key={itemIdx} className="flex items-start gap-2">
                                  {'icon' in item && (
                                    <div className="flex-shrink-0 mt-0.5">
                                      {item.icon}
                                    </div>
                                  )}
                                  <div className={`flex flex-col ${('icon' in item) ? '' : 'sm:flex-row sm:items-baseline w-full'}`}>
                                    {item.label && (
                                      <span className={`text-stone-600 text-sm font-medium ${('icon' in item) ? '' : 'sm:w-1/3'}`}>
                                        {item.label}:
                                      </span>
                                    )}
                                    <span className={`text-stone-700 ${'icon' in item ? '' : 'sm:w-2/3'}`}>
                                      {item.value}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Biography */}
                  {profile.bio && (
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <User className="h-5 w-5 text-orange-600 mr-2" />
                        <h2 className="text-base font-serif font-semibold text-stone-800">About Me</h2>
                      </div>

                      <div className="bg-white p-3 rounded-md border border-orange-100">
                        <p className="text-stone-700 whitespace-pre-line">{profile.bio}</p>
                      </div>
                    </div>
                  )}

                  {/* Interests */}
                  {profile.interests && (
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <Heart className="h-5 w-5 text-orange-600 mr-2" />
                        <h2 className="text-base font-serif font-semibold text-stone-800">Interests</h2>
                      </div>

                      <div className="bg-white p-3 rounded-md border border-orange-100">
                        <p className="text-stone-700 whitespace-pre-line">{profile.interests}</p>
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  {profile.tags && (
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <Info className="h-5 w-5 text-orange-600 mr-2" />
                        <h2 className="text-base font-serif font-semibold text-stone-800">Profile Tags</h2>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {profile.tags.split(',').map((tag, index) => (
                          <Badge key={index} variant="outline" className="bg-orange-50 text-stone-700 border-orange-200">
                            {tag.trim()}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Member Since */}
                  {profile.createdAt && (
                    <div className="flex items-center justify-end text-xs text-stone-500 mt-3 gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>Member since {formatDate(profile.createdAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex justify-center gap-3 py-5 px-6 border-t border-orange-100 mt-6 flex-wrap">
              <Button
                onClick={() => router.push('/')}
                variant="outline"
                className="border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                size="sm"
              >
                <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
                Back to Profiles
              </Button>

              {isAdmin && (
                <>
                  <Button
                    onClick={() => {
                      router.push(`/admin/edit/${params.id}/`)
                    }}
                    variant="outline"
                    className="border-orange-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                    size="sm"
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1.5" />
                    Edit Profile
                  </Button>

                  <Button
                    onClick={() => {
                      router.push(`/admin/files/${params.id}`)
                    }}
                    variant="outline"
                    className="border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                    size="sm"
                  >
                    <FileIcon className="h-3.5 w-3.5 mr-1.5" />
                    User Files
                  </Button>
                </>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>

      <div className="w-full h-3 bg-orange-500 mt-10"></div>
      <div className="w-full h-1 bg-orange-600"></div>
    </main>
  )
}