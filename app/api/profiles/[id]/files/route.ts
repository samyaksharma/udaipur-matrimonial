import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export async function GET(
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

    const supabaseUrl = process.env.SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: fileList, error } = await supabase.storage
      .from('profiles')
      .list();

    if (error) {
      console.error("Error listing files:", error);
      return NextResponse.json(
        { success: false, message: "Failed to list files" },
        { status: 500 }
      );
    }

    const userFiles = fileList
      .filter(file => file.name.startsWith(`${userId}__`))
      .map(file => {
        const { data } = supabase.storage
          .from('profiles')
          .getPublicUrl(file.name);

        return {
          name: file.name,
          url: data.publicUrl,
          contentType: file.metadata?.mimetype,
          metadata: file.metadata,
          created_at: file.created_at
        };
      });

    return NextResponse.json({
      success: true,
      files: userFiles
    });

  } catch (error) {
    console.error("Error fetching user files:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch user files" },
      { status: 500 }
    );
  }
}