import { Metadata } from "next";
import { profileMetadata } from "../../metadata";
import { db } from "@/db";
import { profilesTable } from "@/db/schema";
import { eq } from "drizzle-orm";

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // Fetch profile data
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return profileMetadata;
    }

    const profile = await db.select().from(profilesTable).where(eq(profilesTable.id, id)).limit(1);
    
    if (!profile || profile.length === 0) {
      return profileMetadata;
    }

    // Create dynamic metadata
    return {
      title: `${profile[0].name} | Udaipur Matrimonial`,
      description: `View detailed profile of ${profile[0].name} on Udaipur Matrimonial platform.${profile[0].profession ? ` Professional: ${profile[0].profession}.` : ""}${profile[0].city ? ` Location: ${profile[0].city}.` : ""}`,
      keywords: `${profile[0].name}, ${profile[0].profession || ""}, ${profile[0].city || ""}, ${profile[0].state || ""}, ${profile[0].tags || ""}, matrimonial profile, udaipur matrimonial`,
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return profileMetadata;
  }
}