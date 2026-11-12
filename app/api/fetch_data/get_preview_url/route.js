import {
  s3,
  GetObjectCommand,
  getSignedUrl,
} from "../../../config/cloudflareR2Client";

export async function POST(request) {
  try {
    const { file_id } = await request.json();

    if (!file_id) {
      return Response.json({ error: "File id is required." }, { status: 400 });
    }

    // TODO: JWT + DB

    const presignedUrl = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET,
        Key: file_id,
      }),
      { expiresIn: 60 * 10 },
    );

    return Response.json({
      message: "Successfully generated presigned URL.",
      url: presignedUrl,
    });
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return Response.json(
      { error: "Failed to generate presigned URL." },
      { status: 500 },
    );
  }
}
