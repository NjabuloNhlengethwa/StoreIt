import {
  s3,
  PutObjectCommand,
  getSignedUrl,
} from "../../../config/cloudflareR2Client";
import supabase from "../../../config/supabaseClient";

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

// export async function PUT(request) {
//   try {
//     const formData = await request.formData();
//     const currentDirectory = formData.get("currentDirectory");
//     const files = formData.getAll("files");

//     const filesToUpload = Array.from(files).map((file) => {
//       const id = v7();
//       return {
//         type: "file",
//         user_id: null,
//         object: file,
//         file_id: id,
//         parent_id: currentDirectory,
//         file_name: file.name,
//         file_size: file.size,
//         file_type: file.type,
//         created_at: new Date(),
//         marked_for_deletion: false,
//         deleted_at: null,
//       };
//     });

//     const r2Responses = await Promise.all(
//       filesToUpload.map(async (file) => {
//         const body = new Uint8Array(await file.object.arrayBuffer());

//         return s3.send(
//           new PutObjectCommand({
//             Bucket: process.env.NEXT_PUBLIC_R2_BUCKET,
//             Key: file.file_id,
//             Body: body,
//             ContentType: file.file_type,
//           }),
//         );
//       }),
//     );
