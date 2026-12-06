import { headers } from "next/headers";
import { makeAdminClient, makeClient } from "@/lib/supabaseClient";
import { s3, DeleteObjectsCommand } from "@/lib/cloudflareR2Client";

const isOlderThan30Days = (dateToCheck) => {
  const targetDate = new Date(dateToCheck).toISOString().split("T")[0];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  return targetDate < thirtyDaysAgo;
};

export async function POST(request) {
  try {
    const headersList = await headers();

    const authHeader = headersList.get("x-cron-secret");

    const cron_secret = process.env.CRON_JOB_SECRET;

    if (!authHeader || authHeader !== cron_secret) {
      return Response.json({
        message: "Unauthorized",
        status: 401,
      });
    }
    const client = makeAdminClient();

    const required_fields = "file_id, file_type, type, deleted_at";

    const { data, error } = await client
      .from("storeit")
      .select(required_fields)
      .eq("marked_for_deletion", true);

    if (error) {
      throw new Error("An error occurred during file meta data retreaval.");
    }

    if (data.length === 0)
      return Response.json({
        message: "Bin empty.",
        status: 204,
      });

    const expired_files = data.filter((item) => isOlderThan30Days(item.deleted_at));

    if (expired_files.length === 0)
      return Response.json({
        message: "No file older than 30 days in the Bin.",
        status: 204,
      });

    const deletedFileRes = await s3.send(
      new DeleteObjectsCommand({
        Bucket: process.env.R2_BUCKET,
        Delete: {
          Objects: expired_files.map((item) => ({
            Key: item.file_id,
          })),
        },
      }),
    );

    deletedFileRes.Deleted.map(async (key) => {
      await client.from("storeit").delete().eq("file_id", key.Key).select();
    });

    return Response.json({
      message: "Files removed.",
      status: 200,
    });
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during file purging." },
      { status: 500 },
    );
  }
}

// 01a23fa7-068f-75d2-b8a6-1cf3d8a42cff

// {
//     "message": "Endpoint works!",
//     "response": {
//         "Deleted": [
//             {
//                 "Key": "01a1d071-62df-71e7-a825-0ec717525e95"
//             },
//             {
//                 "Key": "01a1d02a-0c5b-731b-b99c-110dac5b4f1c"
//             }
//         ],
//         "$metadata": {
//             "httpStatusCode": 200,
//             "attempts": 1,
//             "totalRetryDelay": 0
//         }
//     }
// }
