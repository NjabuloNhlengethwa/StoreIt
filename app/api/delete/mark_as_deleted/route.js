import { cookies } from "next/headers";
import { makeClient } from "@/lib/supabaseClient";
import { s3, DeleteObjectCommand } from "@/lib/cloudflareR2Client";

export async function PATCH(request) {
  try {
    const { file_id } = await request.json();

    // THIS ONLY MOVES FILES TO THE BIN
    // NOT FOLDERS GANG

    if (!file_id) {
      return Response.json({ message: "Missing file id." }, { status: 400 });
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

    const { new_data, new_error } = await client
      .from("storeit")
      .update({
        marked_for_deletion: true,
        deleted_at: new Date().toISOString(),
      })
      .match({ file_id: file_id, user_id: authData.user.id })
      .select();

    if (new_error) {
      throw error;
    }

    return Response.json({
      message: "File moved to the bin.",
      response: new_data,
    });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during file retrieval." },
      { status: 500 },
    );
  }
}
