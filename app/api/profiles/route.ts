import { NextResponse } from "next/server";
import { db } from "@/db";
import { profilesTable, type InsertProfile } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const isActive = url.searchParams.get('active') === 'true';
    const includeHidden = url.searchParams.get('includeHidden') === 'true';

    let profiles;

    if (isActive && !includeHidden) {
      profiles = await db.select()
        .from(profilesTable)
        .where(eq(profilesTable.isActive, true))
        .orderBy(desc(profilesTable.createdAt));
    } else {
      profiles = await db.select()
        .from(profilesTable)
        .orderBy(desc(profilesTable.createdAt));
    }

    return NextResponse.json({ success: true, profiles });
  } catch (error) {
    console.error("Error fetching profiles:", error);
    return NextResponse.json(
      {
        success: false, message: "Failed to fetch profiles" + error
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const profileData: InsertProfile = await request.json();
    console.log("Incoming profileData:", profileData)

    const result = await db.insert(profilesTable).values(profileData).returning();

    return NextResponse.json({ success: true, profile: result[0] });
  } catch (error) {
    console.error("Error creating profile:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create profile" },
      { status: 500 }
    );
  }
}