import {
  s3,
  PutObjectCommand,
  getSignedUrl,
} from "../../../config/cloudflareR2Client";
import supabase from "../../../config/supabaseClient";

export async function PUT(request) {
  try {
    const { files_info, successfulUploadsArray, currentDirectory, user } =
      await request.json();

    const recordsToInsert = Array.from(successfulUploadsArray).map((i) => {
      const file = files_info[i];
      return {
        file_id: file.uuid,
        type: "file",
        user_id: user.id,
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

    const { data, error } = await supabase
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
