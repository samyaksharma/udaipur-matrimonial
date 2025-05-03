"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Profile } from "@/db/schema"
import { User, BadgeCheck, EyeOff, Pencil, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ProfileListProps {
  profiles: Profile[]
}

export function ProfileList({ profiles, onBackClick }: ProfileListProps & { onBackClick?: () => void }) {
  const [searchTerm, setSearchTerm] = React.useState("")

  const filteredProfiles = React.useMemo(() => {
    if (!searchTerm) return profiles

    const term = searchTerm.toLowerCase()
    return profiles.filter(profile => {
      const nameMatch = profile.name?.toLowerCase().includes(term)
      const emailMatch = profile.email?.toLowerCase().includes(term)
      return nameMatch || emailMatch
    })
  }, [profiles, searchTerm])

  const activeProfiles = filteredProfiles.filter(p => p.isActive)
  const hiddenProfiles = filteredProfiles.filter(p => !p.isActive)

  return (
    <div className="mt-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Manage Profiles</h2>
          <p className="text-muted-foreground mt-1">
            {profiles.length} total profiles ({activeProfiles.length} active, {hiddenProfiles.length} hidden)
          </p>
        </div>
        {onBackClick && (
          <Button
            variant="outline"
            onClick={onBackClick}
            className="border-orange-200 text-orange-700 hover:bg-orange-50"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Create Form
          </Button>
        )}
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by name or email..."
          className="w-full p-2 border rounded-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-8">
        {/* Active Profiles */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Active Profiles</h3>
          {activeProfiles.length === 0 ? (
            <p className="text-muted-foreground">No active profiles found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeProfiles.map(profile => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  isActive={true}
                />
              ))}
            </div>
          )}
        </div>

        {/* Hidden Profiles */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Hidden Profiles</h3>
          {hiddenProfiles.length === 0 ? (
            <p className="text-muted-foreground">No hidden profiles found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {hiddenProfiles.map(profile => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  isActive={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProfileCard({ profile, isActive }: { profile: Profile, isActive: boolean }) {
  return (
    <Card className={`overflow-hidden transition-all ${isActive
      ? "border-primary/40 hover:border-primary"
      : "border-destructive/20 hover:border-destructive/40 bg-muted/50"
      }`}>
      <div className="relative h-32 bg-secondary flex items-center justify-center">
        {profile.profile_picture_url ? (
          <Image
            src={profile.profile_picture_url}
            alt={profile.name || "Profile picture"}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <User className="h-8 w-8 text-muted-foreground" />
          </div>
        )}

        {/* Status indicators */}
        <div className="absolute top-2 right-2 flex gap-2">
          {profile.isVerified && (
            <span className="bg-primary text-primary-foreground text-xs py-1 px-2 rounded-full flex items-center">
              <BadgeCheck className="h-3 w-3 mr-1" />
              Verified
            </span>
          )}
          {!isActive && (
            <span className="bg-destructive/80 text-white text-xs py-1 px-2 rounded-full flex items-center">
              <EyeOff className="h-3 w-3 mr-1" />
              Hidden
            </span>
          )}
        </div>
      </div>

      <CardHeader className="p-4">
        <CardTitle className="text-base font-medium flex justify-between items-center">
          <span>{profile.name || "Unnamed Profile"}</span>
          <Link
            href={`/admin/edit/${profile.id}`}
            aria-label="Edit Profile"
            className="text-muted-foreground hover:text-foreground"
          >
            <Pencil className="h-4 w-4" />
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="p-4 pt-0 text-sm space-y-2">
        <p className="text-muted-foreground">
          {profile.email}
        </p>

        <div className="flex gap-2">
          <span className="text-xs bg-secondary px-2 py-0.5 rounded-full">
            {profile.age ? `${profile.age} years` : "Age N/A"}
          </span>

          {profile.sex && (
            <span className="text-xs bg-secondary px-2 py-0.5 rounded-full">
              {profile.sex.charAt(0).toUpperCase() + profile.sex.slice(1)}
            </span>
          )}
        </div>

        <div className="flex justify-between pt-2">
          <Link
            href={`/profile/${profile.id}`}
            className="text-primary hover:underline text-xs"
          >
            View Profile
          </Link>

          <Link
            href={`/admin/edit/${profile.id}`}
            aria-label="Edit Profile"
            className="text-primary hover:underline text-xs"
          >
            Edit Profile
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}