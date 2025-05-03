import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { db } from "@/db";
import { profilesTable as profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const adminSession = cookieStore.get('admin-session');

    if (!adminSession?.value) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const supabaseUrl = process.env.SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const profileId = formData.get("profileId") as string;

    if (!file) {
      return NextResponse.json(
        { success: false, message: "No file provided" },
        { status: 400 }
      );
    }

    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed."
        },
        { status: 400 }
      );
    }

    const fiveMB = 5 * 1024 * 1024;
    if (file.size > fiveMB) {
      return NextResponse.json(
        {
          success: false,
          message: "File size exceeds the 5MB limit."
        },
        { status: 400 }
      );
    }

    let existingImageUrl = null;
    if (profileId) {
      try {
        const existingProfile = await db.query.profilesTable.findFirst({
          where: eq(profiles.id, parseInt(profileId))
        });

        if (existingProfile && existingProfile.profile_picture_url) {
          existingImageUrl = existingProfile.profile_picture_url;
        }
      } catch (dbError) {
        console.error("Error fetching profile:", dbError);
      }
    }

    const timestamp = new Date().getTime();
    const fileExtension = file.name.split('.').pop();

    const category = formData.get("category") as string || "profile";
    const userId = profileId || "unknown";

    const fileName = `${userId}__${category}__${timestamp}.${fileExtension}`;

    const { data: buckets, error: bucketsError } = await supabase.storage
      .listBuckets();

    if (bucketsError) {
      console.error("Error listing buckets:", bucketsError);
      return NextResponse.json(
        { success: false, message: "Error accessing storage" },
        { status: 500 }
      );
    }

    const profilesBucketExists = buckets.some(bucket => bucket.name === 'profiles');

    if (!profilesBucketExists) {
      const { error: createBucketError } = await supabase.storage
        .createBucket('profiles', {
          public: true,
          fileSizeLimit: 5 * 1024 * 1024
        });

      if (createBucketError) {
        console.error("Error creating bucket:", createBucketError);
        return NextResponse.json(
          { success: false, message: "Error creating storage bucket" },
          { status: 500 }
        );
      }
    }

    const { data, error } = await supabase.storage
      .from('profiles')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error("Supabase storage error:", error);
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage
      .from('profiles')
      .getPublicUrl(fileName);

    if (existingImageUrl) {
      try {
        const oldFileName = existingImageUrl.split('/').pop();

        if (oldFileName) {
          const { error: deleteError } = await supabase.storage
            .from('profiles')
            .remove([oldFileName]);

          if (deleteError) {
            console.error("Error deleting old file:", deleteError);
          }
        }
      } catch (deleteError) {
        console.error("Error during old file deletion:", deleteError);
      }
    }

    if (profileId) {
      try {
        await db.update(profiles)
          .set({
            profile_picture_url: urlData.publicUrl,
            profile_picture_type: 'upload'
          })
          .where(eq(profiles.id, parseInt(profileId)));
      } catch (updateError) {
        console.error("Error updating profile with new image URL:", updateError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "File uploaded successfully",
      url: urlData.publicUrl,
      fileName: fileName
    });

  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { success: false, message: "Failed to upload file" },
      { status: 500 }
    );
  }
}