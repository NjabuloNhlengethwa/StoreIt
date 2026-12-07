import { cookies } from "next/headers";
import { makeClient } from "@/lib/supabaseClient";

export async function POST(request) {
  try {
    const { currentDirectory } = await request.json();

    const bin = "4f9c8803-3958-428e-bdfa-c00a838d8424";

    const cookieStore = await cookies();
    const accessToken = cookieStore.get(
      process.env.SUPABASE_ACC_TKN_STRING,
    )?.value;

    // NO TOKEN MEANS NOT LOGGED IN (OR THE TOKEN EXPIRED)
    if (!accessToken) {
      return Response.json({ message: "Not authenticated." }, { status: 401 });
    }

    const client = makeClient(accessToken);

    const { data: authData, error: authError } =
      await client.auth.getUser(accessToken);

    if (authError || !authData.user) {
      return Response.json({ message: "Not authenticated." }, { status: 401 });
    }

    if (!currentDirectory) {
      return Response.json({ message: "Missing directory." }, { status: 400 });
    }

    const requiredFields =
      "file_id, type, file_size, file_type, file_name, created_at, deleted_at, is_starred";

    const matchFields = {
      user_id: authData.user.id,
      marked_for_deletion: currentDirectory === bin,
    };

    if (currentDirectory !== bin) {
      matchFields.parent_id = currentDirectory;
    }

    const { data, error } = await client
      .from("storeit")
      .select(requiredFields)
      .match(matchFields);

    if (error) {
      throw error;
    }

    return Response.json({
      message: "Files retrieved successfully.",
      response: data,
    });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during file retrieval." },
      { status: 500 },
    );
  }
}
