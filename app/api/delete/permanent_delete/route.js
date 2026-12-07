import { cookies } from "next/headers";
import { makeClient } from "@/lib/supabaseClient";
import { s3, DeleteObjectCommand } from "@/lib/cloudflareR2Client";

export async function DELETE(request) {
  try {
    const { file_id } = await request.json();

    // if (!file_id) {
    //   return Response.json({ message: "Missing file id." }, { status: 400 });
    // }

    // const cookieStore = await cookies();
    // const accessToken = cookieStore.get(
    //   process.env.SUPABASE_ACC_TKN_STRING,
    // )?.value;

    // // NO TOKEN MEANS NOT LOGGED IN (OR THE TOKEN EXPIRED)
    // if (!accessToken) {
    //   return Response.json({ message: "Not authenticated." }, { status: 401 });
    // }

    // const client = makeClient(accessToken);

    // const { data: authData, error: authError } =
    //   await client.auth.getUser(accessToken);

    // if (authError || !authData.user) {
    //   return Response.json({ message: "Not authenticated." }, { status: 401 });
    // }

    // const deleteFileResponse = await s3.send(
    //   new DeleteObjectCommand({
    //     Bucket: process.env.R2_BUCKET,
    //     Key: file_id,
    //   }),
    // );

    // if (deleteFileResponse.$metadata.httpStatusCode !== 204) {
    //   return Response.json({
    //     message: "Could not delete file. Please try again.",
    //     status: 500,
    //   });
    // }

    // const { data, error } = await client
    //   .from("storeit")
    //   .delete()
    //   .eq("file_id", file_id)
    //   .select();

    // if (error) {
    //   throw error;
    // }

    return Response.json({
      message: `Deleting ${file_id}`,
    });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during file retrieval." },
      { status: 500 },
    );
  }
}
