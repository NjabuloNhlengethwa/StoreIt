import { makeClient } from "@/app/config/supabaseClient";
import { cookies } from "next/headers";

import { v7 } from "uuid";

export async function PUT(request) {
  try {
    const { newFolderName, currentDirectory } = await request.json();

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

    const folderName = newFolderName?.trim();

    if (!folderName || !currentDirectory || !authData.user.id) {
      return Response.json(
        { message: "Missing folder name, directory or user." },
        { status: 400 },
      );
    }

    // CHECK FOR AN EXISTING FOLDER WITH THE SAME NAME IN THIS FOLDER
    const { data: existing, error: existingError } = await client
      .from("storeit")
      .select("file_id")
      .match({
        user_id: authData.user.id,
        parent_id: currentDirectory,
        file_name: folderName,
      })
      .is("deleted_at", null)
      .limit(1);

    if (existingError) {
      throw existingError;
    }

    if (existing.length > 0) {
      return Response.json(
        {
          message: `${folderName} already exists in this folder. Try another name.`,
        },
        { status: 409 },
      );
    }

    // CREATE THE FOLDER ROW
    const { data: folder, error: insertError } = await client
      .from("storeit")
      .insert({
        file_id: v7(),
        type: "folder",
        user_id: authData.user.id,
        parent_id: currentDirectory,
        file_name: folderName,
        file_size: null,
        file_type: "folder",
        created_at: new Date().toISOString(),
        deleted_at: null,
        marked_for_deletion: false,
        is_starred: false,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    return Response.json(
      { message: "Folder created successfully.", response: folder },
      { status: 201 },
    );
  } catch (error) {
    return Response.json(
      { message: error.message || "An error occurred during folder creation." },
      { status: 500 },
    );
  }
}
