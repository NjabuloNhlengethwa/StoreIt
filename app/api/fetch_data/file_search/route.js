import { cookies } from "next/headers";
import { makeClient } from "@/lib/supabaseClient";

export async function POST(request) {
  try {
    const { search_term } = await request.json();

    if (!search_term) {
      return Response.json(
        { message: "Missing search term." },
        { status: 400 },
      );
    }

    const cookieStore = await cookies();
    const accessToken = cookieStore.get(
      process.env.SUPABASE_ACC_TKN_STRING,
    )?.value;

    if (!accessToken) {
      return Response.json({ message: "Not authenticated." }, { status: 401 });
    }

    const client = makeClient(accessToken);

    const { data: authData, error: authError } =
      await client.auth.getUser(accessToken);

    if (authError || !authData.user) {
      return Response.json({ message: "Not authenticated." }, { status: 401 });
    }

    const requiredFields = "file_id, type, file_size, file_type, file_name, created_at";

    const { data, error } = await client
      .from("storeit")
      .select(requiredFields)
      .eq("user_id", authData.user.id)
      .ilike("file_name", `%${search_term}%`)
      .is("marked_for_deletion", false)
      .limit(20);

    if (error) {
      throw error;
    }

    return Response.json({
      message: "Files retrieved successfully.",
      data: data,
    });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during file retrieval." },
      { status: 500 },
    );
  }
}
