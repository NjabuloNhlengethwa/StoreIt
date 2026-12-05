import { makeClient } from "@/lib/supabaseClient";
import { cookies } from "next/headers";

export async function PATCH(request) {
  try {
    const { file_id, is_starred } = await request.json();

    if (!file_id || is_starred === undefined) {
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

    const { data, error } = await client
      .from("storeit")
      .update({ is_starred: !is_starred })
      .match({
        user_id: authData.user.id,
        file_id: file_id,
      })
      .select()
      .single();

    if (error) throw error;

    return Response.json(
      { message: "File starred successfully.", response: data },
      { status: 200 },
    );
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during folder creation." },
      { status: 500 },
    );
  }
}
