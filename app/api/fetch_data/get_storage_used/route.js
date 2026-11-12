import { cookies } from "next/headers";
import { makeClient } from "../../../config/supabaseClient";

export async function GET() {
  try {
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

    const { data, error } = await client
      .from("storeit")
      .select("file_size")
      .eq("user_id", authData.user.id);

    if (error) {
      throw error;
    }

    const used = (data ?? []).reduce(
      (acc, row) => acc + Number(row.file_size ?? 0),
      0,
    );

    return Response.json({ used });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during file retrieval." },
      { status: 500 },
    );
  }
}
2684354560
21474836480