import { NextResponse } from "next/server";
import { db } from "@/db";
import { profilesTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const input = await params
    const id = parseInt(input.id);

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid profile ID" },
        { status: 400 }
      );
    }

    const profile = await db.select().from(profilesTable).where(eq(profilesTable.id, id)).limit(1);

    if (!profile || profile.length === 0) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    const cookieStore = await cookies();
    const adminSession = cookieStore.get('admin-session');

    if (!profile[0].isActive && !adminSession?.value) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, profile: profile[0] });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PUT(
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
    const parameter = await params
    const id = parseInt(parameter.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid profile ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const existingProfile = await db.select({ id: profilesTable.id })
      .from(profilesTable)
      .where(eq(profilesTable.id, id))
      .limit(1);

    if (!existingProfile || existingProfile.length === 0) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    const updateData: any = { ...body };

    if (updateData.updatedAt) {
      updateData.updatedAt = new Date(updateData.updatedAt);
    }

    delete updateData.createdAt;

    await db.update(profilesTable)
      .set(updateData)
      .where(eq(profilesTable.id, id));

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully"
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return PUT(request, { params });
}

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

    const parameter = await params;
    const id = parseInt(parameter.id);

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid profile ID" },
        { status: 400 }
      );
    }

    const existingProfile = await db.select({ id: profilesTable.id })
      .from(profilesTable)
      .where(eq(profilesTable.id, id))
      .limit(1);

    if (!existingProfile || existingProfile.length === 0) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    await db.delete(profilesTable)
      .where(eq(profilesTable.id, id));

    return NextResponse.json({
      success: true,
      message: "Profile deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting profile:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete profile" },
      { status: 500 }
    );
  }
}