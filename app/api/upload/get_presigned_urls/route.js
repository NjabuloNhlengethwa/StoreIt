import {
  s3,
  PutObjectCommand,
  getSignedUrl,
} from "../../../config/cloudflareR2Client";

export async function PUT(request) {
  const { files_info } = await request.json();

  const urlExpirationTime = 15;

  const presignedURLS = await Promise.allSettled(
    files_info.map(async (f) => {
      const putUrl = await getSignedUrl(
        s3,
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET,
          Key: f.uuid,
          ContentType: f.type,
        }),
        {
          expiresIn: urlExpirationTime,
        },
      );

      return putUrl;
    }),
  );

  return Response.json({
    message: "Sucessfully Generated Presigned Urls.",
    URLS: presignedURLS,
  });
}
