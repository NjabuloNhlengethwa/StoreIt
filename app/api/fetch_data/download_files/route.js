import { cookies } from "next/headers";
import { makeClient } from "../../../config/supabaseClient";
import { s3, GetObjectCommand } from "@/app/config/cloudflareR2Client";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function POST(request) {
  try {
    const { file_id, file_name } = await request.json();

    if (!file_id) {
      return Response.json({ message: "File id is required." }, { status: 400 });
    }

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

    // const rawName = file_name || "download";
    // const safeName = String(rawName).replace(/[\r\n"\\/]/g, "_");
    // const asciiName = safeName.replace(/[^\x20-\x7E]/g, "_");
    const disposition = `attachment; filename="${file_name}";`;

    const timeToLive = 60 * 10;

    const url = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET,
        Key: file_id,
        ResponseContentDisposition: disposition,
      }),
      { expiresIn: timeToLive },
    );

    return Response.json({
      message: "Download link created successfully.",
      url,
      filename: file_name,
    });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during file retrieval." },
      { status: 500 },
    );
  }
}