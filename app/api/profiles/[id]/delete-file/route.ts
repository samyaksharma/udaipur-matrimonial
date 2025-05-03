import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { db } from "@/db";
import { profilesTable as profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const adminSession = cookieStore.get('admin-session');

    if (!adminSession?.value) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: userId } = await params;

    const { fileName } = await request.json();

    if (!fileName) {
      return NextResponse.json(
        { success: false, message: "Filename is required" },
        { status: 400 }
      );
    }

    if (fileName.includes('__') && !fileName.startsWith(`${userId}__`)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access to this file" },
        { status: 403 }
      );
    }

    const supabaseUrl = process.env.SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error } = await supabase.storage
      .from('profiles')
      .remove([fileName]);

    if (error) {
      console.error("Error deleting file from storage:", error);
      return NextResponse.json(
        { success: false, message: `Failed to delete file: ${error.message}` },
        { status: 500 }
      );
    }

    try {
      const profile = await db.query.profilesTable.findFirst({
        where: eq(profiles.id, parseInt(userId))
      });

      if (profile && profile.profile_picture_url) {
        const profilePicFilename = profile.profile_picture_url.split('/').pop();

        if (profilePicFilename === fileName) {
          await db.update(profiles)
            .set({
              profile_picture_url: "",
              profile_picture_type: ""
            })
            .where(eq(profiles.id, parseInt(userId)));
        }
      }
    } catch (dbError) {
      console.error("Error updating profile after file deletion:", dbError);
    }

    return NextResponse.json({
      success: true,
      message: "File deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete file" },
      { status: 500 }
    );
  }
}