import { supabase } from "../services/supabaseClient";

export async function likeSong(mediaId, userId) {
  return supabase.from("liked_items").insert({
    user_id: userId,
    media_id: mediaId
  });
}

export async function unlikeSong(mediaId, userId) {
  return supabase
    .from("liked_items")
    .delete()
    .eq("user_id", userId)
    .eq("media_id", mediaId);
}

export async function isLiked(mediaId, userId) {
  const { data } = await supabase
    .from("liked_items")
    .select("id")
    .eq("user_id", userId)
    .eq("media_id", mediaId)
    .maybeSingle();

  return !!data;
}
