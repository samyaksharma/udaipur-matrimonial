"use client"

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Profile } from '@/db/schema'
import {
  User,
  MapPin,
  Briefcase,
  GraduationCap,
  ArrowRight,
  BadgeCheck,
  Filter,
  X,
  ChevronDown,
  Search,
  Pencil
} from 'lucide-react'

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface FilterOptions {
  age: {
    min: number | null;
    max: number | null;
  };
  sex: string;
  location: string;
  qualification: string;
  profession: string;
  name: string;
  organization: string;
  designation: string;
  city: string;
  state: string;
  country: string;
  institution: string;
  specialization: string;
  bio: string;
  interests: string;
  tags: string;
}

export default function Home() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [filteredProfiles, setFilteredProfiles] = useState<Profile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<FilterOptions>({
    age: { min: null, max: null },
    sex: 'unknown',
    location: '',
    qualification: '',
    profession: '',
    name: '',
    organization: '',
    designation: '',
    city: '',
    state: '',
    country: '',
    institution: '',
    specialization: '',
    bio: '',
    interests: '',
    tags: ''
  })
  const [activeFiltersCount, setActiveFiltersCount] = useState(0)
  const profilesPerPage = 6


  const sexOptions = [...new Set(profiles.filter(p => p.sex).map(p => p.sex))].sort()

  const locationOptions = [...new Set(profiles
    .filter(p => p.city || p.state || p.country)
    .map(p => [p.city, p.state, p.country].filter(Boolean).join(', '))
  )].sort()

  const qualificationOptions = [...new Set(profiles
    .filter(p => p.highestQualification)
    .map(p => p.highestQualification)
  )].sort()

  const professionOptions = [...new Set(profiles
    .filter(p => p.profession)
    .map(p => p.profession)
  )].sort()

  const applyFilters = () => {
    let result = [...profiles]
    let count = 0

    if (filters.sex && filters.sex !== 'unknown') {
      result = result.filter(profile => profile.sex === filters.sex)
      count++
    }

    if (filters.age?.min !== null) {
      result = result.filter(profile => profile.age && profile.age >= (filters.age?.min || 0))
      count++
    }
    if (filters.age?.max !== null) {
      result = result.filter(profile => profile.age && profile.age <= (filters.age?.max || 100))
      count++
    }

    if (filters.name) {
      result = result.filter(profile =>
        profile.name?.toLowerCase().includes(filters.name.toLowerCase() || '')
      )
      count++
    }

    if (filters.profession) {
      result = result.filter(profile =>
        profile.profession?.toLowerCase().includes(filters.profession.toLowerCase() || '')
      )
      count++
    }

    if (filters.organization) {
      result = result.filter(profile =>
        profile.organization?.toLowerCase().includes(filters.organization.toLowerCase() || '')
      )
      count++
    }

    if (filters.designation) {
      result = result.filter(profile =>
        profile.designation?.toLowerCase().includes(filters.designation.toLowerCase() || '')
      )
      count++
    }

    if (filters.location) {
      result = result.filter(profile => {
        const profileLocation = [profile.city, profile.state, profile.country].filter(Boolean).join(', ')
        return profileLocation.toLowerCase().includes(filters.location.toLowerCase() || '')
      })
      count++
    }

    if (filters.city) {
      result = result.filter(profile =>
        profile.city?.toLowerCase().includes(filters.city.toLowerCase() || '')
      )
      count++
    }

    if (filters.state) {
      result = result.filter(profile =>
        profile.state?.toLowerCase().includes(filters.state.toLowerCase() || '')
      )
      count++
    }

    if (filters.country) {
      result = result.filter(profile =>
        profile.country?.toLowerCase().includes(filters.country.toLowerCase() || '')
      )
      count++
    }

    if (filters.qualification) {
      result = result.filter(profile =>
        profile.highestQualification?.toLowerCase().includes(filters.qualification.toLowerCase() || '')
      )
      count++
    }

    if (filters.institution) {
      result = result.filter(profile =>
        profile.institution?.toLowerCase().includes(filters.institution.toLowerCase() || '')
      )
      count++
    }

    if (filters.specialization) {
      result = result.filter(profile =>
        profile.specialization?.toLowerCase().includes(filters.specialization.toLowerCase() || '')
      )
      count++
    }

    if (filters.bio) {
      result = result.filter(profile =>
        profile.bio?.toLowerCase().includes(filters.bio.toLowerCase() || '')
      )
      count++
    }

    if (filters.interests) {
      result = result.filter(profile =>
        profile.interests?.toLowerCase().includes(filters.interests.toLowerCase() || '')
      )
      count++
    }

    if (filters.tags) {
      result = result.filter(profile =>
        profile.tags?.toLowerCase().includes(filters.tags.toLowerCase() || '')
      )
      count++
    }

    setActiveFiltersCount(count)
    setFilteredProfiles(result)
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFilters({
      age: { min: null, max: null },
      sex: 'unknown',
      location: '',
      qualification: '',
      profession: '',
      name: '',
      organization: '',
      designation: '',
      city: '',
      state: '',
      country: '',
      institution: '',
      specialization: '',
      bio: '',
      interests: '',
      tags: ''
    })
    setFilteredProfiles(profiles)
    setActiveFiltersCount(0)
    setCurrentPage(1)
  }

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => {
      if (key === 'ageMin') {
        return { ...prev, age: { ...prev.age, min: value === 'any' ? null : parseInt(value) } };
      }
      if (key === 'ageMax') {
        return { ...prev, age: { ...prev.age, max: value === 'any' ? null : parseInt(value) } };
      }
      return { ...prev, [key]: value };
    });
  }

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/profiles?active=true')

        if (!response.ok) {
          throw new Error('Failed to fetch profiles')
        }

        const data = await response.json()
        if (data.success) {
          setProfiles(data.profiles)
          setFilteredProfiles(data.profiles)
        } else {
          setError(data.message || 'Failed to load profiles')
        }
      } catch (error) {
        console.error('Error fetching profiles:', error)
        setError('An error occurred while fetching profiles')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfiles()
  }, [])

  const indexOfLastProfile = currentPage * profilesPerPage
  const indexOfFirstProfile = indexOfLastProfile - profilesPerPage
  const currentProfiles = filteredProfiles.slice(indexOfFirstProfile, indexOfLastProfile)
  const totalPages = Math.ceil(filteredProfiles.length / profilesPerPage)

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pageNumbers = []
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i)
  }

  return (
    <main className="min-h-screen bg-orange-50 font-sans antialiased text-stone-700">
      <div className="w-full h-1 bg-orange-600"></div>
      <div className="w-full h-3 bg-orange-500"></div>

      <div className="container mx-auto px-4 py-8">
        <header className="mb-6 text-center">
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-orange-700 mb-2 tracking-tight">
            Udaipur Matrimonial
          </h1>
          <div className="flex justify-center mb-3">
            <div className="w-20 h-0.5 bg-orange-500"></div>
          </div>
          <p className="text-base text-stone-700 max-w-xl mx-auto">
            Discover your perfect match from our selection of Udaipur profiles
          </p>
        </header>

        {/* Filters UI */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex items-center">
              <h2 className="font-serif font-semibold text-lg text-orange-700">Profiles</h2>
              {activeFiltersCount > 0 && (
                <Badge className="ml-2 bg-orange-100 text-orange-700 border-orange-200">
                  {activeFiltersCount} {activeFiltersCount === 1 ? 'filter' : 'filters'} active
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {/* Desktop filters */}
              <div className="hidden md:flex gap-2">
                <Select value={filters.sex} onValueChange={(value) => handleFilterChange('sex', value)}>
                  <SelectTrigger className="w-[120px] border-orange-200 text-sm">
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unknown">Any gender</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex flex-row items-center gap-2 min-w-[260px] border border-orange-200 rounded-md p-3">
                  <div className="flex flex-col gap-2 w-full">
                    <div className="flex justify-between text-xs text-stone-600">
                      <span>Age Range</span>
                      <span>
                        {filters.age?.min !== null ? filters.age.min : 18} - {filters.age?.max !== null ? filters.age.max : 60} years
                      </span>
                    </div>
                    <Slider
                      className="py-1"
                      min={18}
                      max={60}
                      step={1}
                      value={[
                        filters.age?.min !== null ? filters.age.min : 18,
                        filters.age?.max !== null ? filters.age.max : 60
                      ]}
                      onValueChange={(values) => {
                        handleFilterChange('ageMin', values[0].toString());
                        handleFilterChange('ageMax', values[1].toString());
                      }}
                    />
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className={`border-orange-200 text-orange-700 hover:bg-orange-100 ${showFilters ? 'bg-orange-100' : ''}`}
                  onClick={() => setShowFilters(!showFilters)}
                >
                  More Filters
                  {showFilters ? (
                    <ChevronDown className="ml-1 h-3.5 w-3.5 transform rotate-180 transition-transform" />
                  ) : (
                    <ChevronDown className="ml-1 h-3.5 w-3.5 transition-transform" />
                  )}
                </Button>
              </div>

              {/* Mobile filter button */}
              <div className="md:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="border-orange-200">
                      <Filter className="mr-2 h-4 w-4" />
                      Filters
                      {activeFiltersCount > 0 && (
                        <Badge className="ml-2 bg-orange-600 text-white hover:bg-orange-600">
                          {activeFiltersCount}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="w-full sm:max-w-md overflow-y-auto">
                    <SheetHeader className='p-2'>
                      <SheetTitle className="font-serif">Filter Profiles</SheetTitle>
                    </SheetHeader>

                    <SheetFooter className="sm:justify-between border-t  gap-1 mt-1 pb-0 pt-2 pl-1 pr-2 no-wrap flex-row ">
                      <Button
                        variant="ghost"
                        className="text-stone-500 border border-stone-500 w-1/2"
                        onClick={clearFilters}
                      >
                        Reset Filters
                      </Button>
                      <SheetClose asChild>
                        <Button
                          className="bg-orange-600 hover:bg-orange-700 w-1/2"
                          onClick={applyFilters}
                        >
                          Apply Filters
                        </Button>
                      </SheetClose>
                    </SheetFooter>

                    <div className="py-2 space-y-6 px-2">
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="gender">
                          <AccordionTrigger className="text-sm font-medium">Gender</AccordionTrigger>
                          <AccordionContent>
                            <div className="flex flex-wrap gap-2 pt-2">
                              <Button
                                variant={filters.sex === 'unknown' ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleFilterChange('sex', 'unknown')}
                                className={filters.sex === 'unknown' ? "bg-orange-600" : "border-orange-200"}
                              >
                                Any
                              </Button>
                              <Button
                                variant={filters.sex === 'male' ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleFilterChange('sex', 'male')}
                                className={filters.sex === 'male' ? "bg-orange-600" : "border-orange-200"}
                              >
                                Male
                              </Button>
                              <Button
                                variant={filters.sex === 'female' ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleFilterChange('sex', 'female')}
                                className={filters.sex === 'female' ? "bg-orange-600" : "border-orange-200"}
                              >
                                Female
                              </Button>
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="age">
                          <AccordionTrigger className="text-sm font-medium">Age Range</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <div className="flex flex-col gap-4">
                                <div className="flex justify-between items-center">
                                  <label className="text-sm text-stone-600">Age Range:</label>
                                  <span className="text-sm font-medium">
                                    {filters.age?.min !== null ? filters.age.min : 18} - {filters.age?.max !== null ? filters.age.max : 60} years
                                  </span>
                                </div>
                                <Slider
                                  className="py-1"
                                  min={18}
                                  max={60}
                                  step={1}
                                  value={[
                                    filters.age?.min !== null ? filters.age.min : 18,
                                    filters.age?.max !== null ? filters.age.max : 60
                                  ]}
                                  onValueChange={(values) => {
                                    handleFilterChange('ageMin', values[0].toString());
                                    handleFilterChange('ageMax', values[1].toString());
                                  }}
                                />
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                  <div>
                                    <label className="text-sm text-stone-600 block mb-1">Min Age</label>
                                    <Input
                                      type="number"
                                      min={18}
                                      max={filters.age?.max || 60}
                                      value={filters.age?.min !== null ? filters.age.min : ''}
                                      placeholder="18"
                                      className="border-orange-200"
                                      onChange={(e) => handleFilterChange('ageMin', e.target.value ? e.target.value : 'any')}
                                    />
                                  </div>
                                  <div>
                                    <label className="text-sm text-stone-600 block mb-1">Max Age</label>
                                    <Input
                                      type="number"
                                      min={filters.age?.min || 18}
                                      max={60}
                                      value={filters.age?.max !== null ? filters.age.max : ''}
                                      placeholder="60"
                                      className="border-orange-200"
                                      onChange={(e) => handleFilterChange('ageMax', e.target.value ? e.target.value : 'any')}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="location">
                          <AccordionTrigger className="text-sm font-medium">Location</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search locations"
                                className="mb-2 border-orange-200"
                                value={filters.location}
                                onChange={(e) => handleFilterChange('location', e.target.value)}
                              />
                              <div className="max-h-40 overflow-y-auto mt-2">
                                <Button
                                  variant={filters.location === '' ? "default" : "outline"}
                                  size="sm"
                                  className={`mb-1 mr-1 ${filters.location === '' ? "bg-orange-600" : "border-orange-200"}`}
                                  onClick={() => handleFilterChange('location', '')}
                                >
                                  Any
                                </Button>
                                {locationOptions.map((option, index) => (
                                  <Button
                                    key={index}
                                    variant={filters.location === option ? "default" : "outline"}
                                    size="sm"
                                    className={`mb-1 mr-1 ${filters.location === option ? "bg-orange-600" : "border-orange-200"}`}
                                    onClick={() => handleFilterChange('location', option)}
                                  >
                                    {option}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="education">
                          <AccordionTrigger className="text-sm font-medium">Education</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search qualifications"
                                className="mb-2 border-orange-200"
                                value={filters.qualification}
                                onChange={(e) => handleFilterChange('qualification', e.target.value)}
                              />
                              <div className="max-h-40 overflow-y-auto mt-2">
                                <Button
                                  variant={filters.qualification === '' ? "default" : "outline"}
                                  size="sm"
                                  className={`mb-1 mr-1 ${filters.qualification === '' ? "bg-orange-600" : "border-orange-200"}`}
                                  onClick={() => handleFilterChange('qualification', '')}
                                >
                                  Any
                                </Button>
                                {qualificationOptions.map((option, index) => (
                                  <Button
                                    key={index}
                                    variant={filters.qualification === option ? "default" : "outline"}
                                    size="sm"
                                    className={`mb-1 mr-1 ${filters.qualification === option ? "bg-orange-600" : "border-orange-200"}`}
                                    onClick={() => handleFilterChange('qualification', option)}
                                  >
                                    {option}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="profession">
                          <AccordionTrigger className="text-sm font-medium">Profession</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search professions"
                                className="mb-2 border-orange-200"
                                value={filters.profession}
                                onChange={(e) => handleFilterChange('profession', e.target.value)}
                              />
                              <div className="max-h-40 overflow-y-auto mt-2">
                                <Button
                                  variant={filters.profession === '' ? "default" : "outline"}
                                  size="sm"
                                  className={`mb-1 mr-1 ${filters.profession === '' ? "bg-orange-600" : "border-orange-200"}`}
                                  onClick={() => handleFilterChange('profession', '')}
                                >
                                  Any
                                </Button>
                                {professionOptions.map((option, index) => (
                                  <Button
                                    key={index}
                                    variant={filters.profession === option ? "default" : "outline"}
                                    size="sm"
                                    className={`mb-1 mr-1 ${filters.profession === option ? "bg-orange-600" : "border-orange-200"}`}
                                    onClick={() => handleFilterChange('profession', option)}
                                  >
                                    {option}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="name">
                          <AccordionTrigger className="text-sm font-medium">Name</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search by name"
                                className="border-orange-200"
                                value={filters.name}
                                onChange={(e) => handleFilterChange('name', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="organization">
                          <AccordionTrigger className="text-sm font-medium">Organization</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search by organization"
                                className="border-orange-200"
                                value={filters.organization}
                                onChange={(e) => handleFilterChange('organization', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="designation">
                          <AccordionTrigger className="text-sm font-medium">Designation</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search by designation"
                                className="border-orange-200"
                                value={filters.designation}
                                onChange={(e) => handleFilterChange('designation', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="institution">
                          <AccordionTrigger className="text-sm font-medium">Institution</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search by institution"
                                className="border-orange-200"
                                value={filters.institution}
                                onChange={(e) => handleFilterChange('institution', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="specialization">
                          <AccordionTrigger className="text-sm font-medium">Specialization</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search by specialization"
                                className="border-orange-200"
                                value={filters.specialization}
                                onChange={(e) => handleFilterChange('specialization', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="bio">
                          <AccordionTrigger className="text-sm font-medium">Bio</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search in bio"
                                className="border-orange-200"
                                value={filters.bio}
                                onChange={(e) => handleFilterChange('bio', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="interests">
                          <AccordionTrigger className="text-sm font-medium">Interests</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search by interests"
                                className="border-orange-200"
                                value={filters.interests}
                                onChange={(e) => handleFilterChange('interests', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="tags">
                          <AccordionTrigger className="text-sm font-medium">Tags</AccordionTrigger>
                          <AccordionContent>
                            <div className="pt-2">
                              <Input
                                placeholder="Search by tags"
                                className="border-orange-200"
                                value={filters.tags}
                                onChange={(e) => handleFilterChange('tags', e.target.value)}
                              />
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </div>

                    {/* <SheetFooter className="sm:justify-between border-t pt-2 no-wrap">
                      <Button
                        variant="ghost"
                        className="text-stone-500"
                        onClick={clearFilters}
                      >
                        Reset Filters
                      </Button>
                      <SheetClose asChild>
                        <Button
                          className="bg-orange-600 hover:bg-orange-700"
                          onClick={applyFilters}
                        >
                          Apply Filters
                        </Button>
                      </SheetClose>
                    </SheetFooter> */}
                  </SheetContent>
                </Sheet>
              </div>

              <Button
                variant="default"
                size="sm"
                className="bg-orange-600 hover:bg-orange-700"
                onClick={applyFilters}
              >
                <Search className="mr-1 h-3.5 w-3.5" />
                Apply
              </Button>

              {activeFiltersCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="border-orange-200 text-orange-700 hover:bg-orange-100"
                  onClick={clearFilters}
                >
                  <X className="mr-1 h-3.5 w-3.5" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Desktop advanced filters panel */}
          {showFilters && (
            <div className="hidden md:block bg-white p-4 rounded-md border border-orange-200 mt-2 mb-4 animate-in fade-in-0 zoom-in-95 duration-150">
              <div className="flex justify-between mb-4">
                <h3 className="font-medium text-orange-700">Advanced Filters</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-stone-500 hover:text-orange-700 hover:bg-orange-50"
                  onClick={() => setShowFilters(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium text-orange-600 mb-2">Basic Search</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Name</label>
                      <Input
                        placeholder="Search by name"
                        className="border-orange-200"
                        value={filters.name}
                        onChange={(e) => handleFilterChange('name', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Tags</label>
                      <Input
                        placeholder="Search by tags"
                        className="border-orange-200"
                        value={filters.tags}
                        onChange={(e) => handleFilterChange('tags', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Bio</label>
                      <Input
                        placeholder="Search in bio"
                        className="border-orange-200"
                        value={filters.bio}
                        onChange={(e) => handleFilterChange('bio', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-orange-600 mb-2">Professional Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Profession</label>
                      <Input
                        placeholder="Search professions"
                        className="border-orange-200"
                        value={filters.profession}
                        onChange={(e) => handleFilterChange('profession', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Organization</label>
                      <Input
                        placeholder="Search organizations"
                        className="border-orange-200"
                        value={filters.organization}
                        onChange={(e) => handleFilterChange('organization', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Designation</label>
                      <Input
                        placeholder="Search designations"
                        className="border-orange-200"
                        value={filters.designation}
                        onChange={(e) => handleFilterChange('designation', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-orange-600 mb-2">Location</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">City</label>
                      <Input
                        placeholder="Search by city"
                        className="border-orange-200"
                        value={filters.city}
                        onChange={(e) => handleFilterChange('city', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">State</label>
                      <Input
                        placeholder="Search by state"
                        className="border-orange-200"
                        value={filters.state}
                        onChange={(e) => handleFilterChange('state', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Country</label>
                      <Input
                        placeholder="Search by country"
                        className="border-orange-200"
                        value={filters.country}
                        onChange={(e) => handleFilterChange('country', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-orange-600 mb-2">Educational Background</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Qualification</label>
                      <Input
                        placeholder="Search qualifications"
                        className="border-orange-200"
                        value={filters.qualification}
                        onChange={(e) => handleFilterChange('qualification', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Institution</label>
                      <Input
                        placeholder="Search institutions"
                        className="border-orange-200"
                        value={filters.institution}
                        onChange={(e) => handleFilterChange('institution', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Specialization</label>
                      <Input
                        placeholder="Search specializations"
                        className="border-orange-200"
                        value={filters.specialization}
                        onChange={(e) => handleFilterChange('specialization', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-orange-600 mb-2">Interests & Preferences</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">Interests</label>
                      <Input
                        placeholder="Search by interests"
                        className="border-orange-200"
                        value={filters.interests}
                        onChange={(e) => handleFilterChange('interests', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-stone-600 block mb-1">General Location</label>
                      <Input
                        placeholder="Search across all locations"
                        className="border-orange-200"
                        value={filters.location}
                        onChange={(e) => handleFilterChange('location', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results count */}
        <div className="mb-4 text-sm text-stone-600">
          {!isLoading && (
            filteredProfiles.length === 0
              ? 'No profiles match your filters'
              : `Showing ${filteredProfiles.length} ${filteredProfiles.length === 1 ? 'profile' : 'profiles'}`
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <Card key={index} className="overflow-hidden border border-orange-100 bg-white shadow-sm">
                <div className="relative h-48 bg-orange-50 rounded-t overflow-hidden">
                  <Skeleton className="h-full w-full" />
                </div>
                <CardHeader className="pb-2 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </CardHeader>
                <CardContent className="py-2 space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-3/5" />
                </CardContent>
                <CardFooter className="border-t border-orange-100 pt-3">
                  <Skeleton className="h-4 w-28" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center p-8 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-orange-700 mb-2 font-medium">{error}</p>
            <p className="text-stone-600">Please try again later</p>
          </div>
        ) : filteredProfiles.length === 0 ? (
          <div className="text-center p-8 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-stone-700 mb-2 font-medium">No profiles match your filters</p>
            <p className="text-stone-600">Try adjusting your filter criteria</p>
            <Button
              variant="outline"
              className="mt-4 border-orange-200 text-orange-700 hover:bg-orange-100"
              onClick={clearFilters}
            >
              <X className="mr-1 h-4 w-4" />
              Clear All Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentProfiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex justify-center">
                <Pagination>
                  <PaginationContent>
                    {currentPage > 1 && (
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => paginate(currentPage - 1)}
                          className="text-orange-700 hover:text-orange-800 hover:bg-orange-50 border-orange-200"
                        />
                      </PaginationItem>
                    )}

                    {pageNumbers.map((number) => (
                      <PaginationItem key={number}>
                        <PaginationLink
                          isActive={currentPage === number}
                          onClick={() => paginate(number)}
                          className={currentPage === number
                            ? "bg-orange-600 text-white hover:bg-orange-700 border-orange-600"
                            : "text-stone-700 hover:bg-orange-50 hover:text-orange-700 border-orange-200"}
                        >
                          {number}
                        </PaginationLink>
                      </PaginationItem>
                    ))}

                    {currentPage < totalPages && (
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => paginate(currentPage + 1)}
                          className="text-orange-700 hover:text-orange-800 hover:bg-orange-50 border-orange-200"
                        />
                      </PaginationItem>
                    )}
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </div>

      <div className="w-full h-3 bg-orange-500 mt-10"></div>
      <div className="w-full h-1 bg-orange-600"></div>
    </main>
  )
}

function ProfileCard({ profile }: { profile: Profile }) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const response = await fetch('/api/auth/verify-admin', {
          method: 'GET',
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setIsAdmin(data.isAdmin === true);
        }
      } catch (error) {
        console.error('Error verifying admin status:', error);
      }
    };

    checkAdminStatus();
  }, []);

  const location = [profile.city, profile.state, profile.country]
    .filter(Boolean)
    .join(', ');

  const infoItems = [];

  if (profile.profession) {
    infoItems.push({
      icon: <Briefcase className="h-4 w-4 text-orange-600 flex-shrink-0" />,
      text: profile.profession,
      subtext: profile.organization
    });
  } else if (profile.organization) {
    infoItems.push({
      icon: <Briefcase className="h-4 w-4 text-orange-600 flex-shrink-0" />,
      text: profile.organization
    });
  }

  if (location) {
    infoItems.push({
      icon: <MapPin className="h-4 w-4 text-orange-600 flex-shrink-0" />,
      text: location
    });
  }

  if (profile.highestQualification) {
    infoItems.push({
      icon: <GraduationCap className="h-4 w-4 text-orange-600 flex-shrink-0" />,
      text: profile.highestQualification
    });
  }

  return (
    <Card className="overflow-hidden border border-orange-200 bg-white hover:shadow-md transition-all duration-300">
      <div className="relative h-48 bg-orange-50">
        {profile.profile_picture_url ? (
          <Image
            src={profile.profile_picture_url}
            alt={profile.name || 'Profile picture'}
            fill
            className="object-contain"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center border border-orange-200">
              <User className="h-10 w-10 text-orange-600" />
            </div>
          </div>
        )}

        {profile.isVerified && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-orange-600 hover:bg-orange-700 border-none px-2 py-0.5">
              <BadgeCheck className="h-3 w-3 mr-1" />
              <span className="text-xs">Verified</span>
            </Badge>
          </div>
        )}
      </div>

      <CardHeader className="pb-2 pt-4">
        <CardTitle className="text-lg font-medium text-orange-700">
          <Link href={`/profile/${profile.id}`} className="hover:text-orange-800">
            {profile.name}
          </Link>
          <div className="flex items-center mt-1 gap-2">
            {profile.age && (
              <span className="text-xs font-normal text-stone-600 bg-orange-50 px-2 py-0.5 rounded-full">
                {profile.age} yrs
              </span>
            )}
            {profile.sex && (
              <span className="text-xs font-normal text-stone-600 bg-orange-50 px-2 py-0.5 rounded-full">
                {profile.sex.charAt(0).toUpperCase() + profile.sex.slice(1)}
              </span>
            )}
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="pb-3">
        {infoItems.length > 0 ? (
          <div className="space-y-2">
            {infoItems.map((item, index) => (
              <div key={index} className="flex items-start gap-2 text-sm">
                {item.icon}
                <div className="text-stone-700">
                  <p>{item.text}</p>
                  {item.subtext && <p className="text-stone-500 text-xs">{item.subtext}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-500 italic">No additional details available</p>
        )}
      </CardContent>

      <CardFooter className="border-t border-orange-100 pt-3 pb-4">
        <div className="flex justify-between w-full">
          <Link
            href={`/profile/${profile.id}`}
            className="text-orange-600 hover:text-orange-700 text-sm font-medium flex items-center transition-colors"
          >
            View Full Profile
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Link>
          {isAdmin && (
            <Link
              href={`/admin/edit/${profile.id}/`}
              className="text-amber-600 hover:text-amber-700 text-sm font-medium flex items-center transition-colors"
            >
              <Pencil className="h-3.5 w-3.5 mr-1" />
              Edit
            </Link>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}