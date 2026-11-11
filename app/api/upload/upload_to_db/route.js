import { cookies } from "next/headers";
import { makeClient } from "../../../config/supabaseClient";

export async function PUT(request) {
  try {
    const { files_info, successfulUploadsArray, currentDirectory } =
      await request.json();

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

    const recordsToInsert = Array.from(successfulUploadsArray).map((i) => {
      const file = files_info[i];
      return {
        file_id: file.uuid,
        type: "file",
        user_id: authData.user.id,
        parent_id: currentDirectory,
        file_size: file.size,
        file_name: file.name,
        file_type: file.type,
        created_at: new Date().toISOString(),
        deleted_at: null,
        marked_for_deletion: false,
        is_starred: false,
      };
    });

    const { data, error } = await client
      .from("storeit")
      .insert(recordsToInsert)
      .select();

    if (error) {
      throw error;
    }

    return Response.json({
      message: "Files uploaded successfully",
      response: data,
    });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during DB insertion" },
      { status: 500 },
    );
  }
}
