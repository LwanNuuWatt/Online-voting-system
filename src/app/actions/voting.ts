"use server";

import { createClient } from "@/lib/supabase/server";

export async function getPublicEvent(eventId: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select(`
        id, title, description, start_date, end_date, banner_url,
        categories (
          id, name,
          candidates (id, name, candidate_number, photo_url, bio)
        )
      `)
      .eq("id", eventId)
      .single();

    if (error) {
      console.error("Error fetching public event:", error);
      return { error: "Failed to fetch event details" };
    }
    return { data };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function getPublicEventResults(eventId: string) {
  try {
    const supabase = await createClient();
    
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id, title, voting_status")
      .eq("id", eventId)
      .single();

    if (eventError || !event) {
      return { error: "Event not found" };
    }

    const { data: categories, error: categoriesError } = await supabase
      .from("categories")
      .select(`
        id, name,
        candidates (
          id, name, candidate_number, photo_url, bio,
          votes (count)
        )
      `)
      .eq("event_id", eventId);

    if (categoriesError) {
      return { error: "Failed to fetch analytics" };
    }

    return { data: { event, categories } };
  } catch (error) {
    return { error: "An unexpected error occurred" };
  }
}


export async function validateVotingCode(code: string) {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("voting_codes")
      .select("id, event_id, status")
      .eq("code_hash", code)
      .eq("status", "active")
      .single();

    if (error || !data) {
      return { error: "Invalid or already used voting code" };
    }

    // Optionally fetch event details to verify it's active
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id, title, start_date, end_date, voting_status")
      .eq("id", data.event_id)
      .single();

    if (eventError || !event) {
      return { error: "Associated event not found" };
    }

    if (event.voting_status !== 'live') {
      return { error: "Voting has not started yet. Please wait for the organizer to open voting." };
    }

    return { data: { codeId: data.id, eventId: data.event_id, event } };
  } catch (error) {
    console.error("Unexpected error validating code:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function submitVote(code: string, candidateIds: string[]) {
  try {
    const supabase = await createClient();

    // 1. Validate the code first
    const { data: codeData, error: codeError } = await supabase
      .from("voting_codes")
      .select("id, event_id, status")
      .eq("code_hash", code)
      .eq("status", "active")
      .single();

    if (codeError || !codeData) {
      return { error: "Invalid or already used voting code" };
    }

    // 2. Prepare vote insertions
    if (candidateIds && candidateIds.length > 0) {
      const voteInserts = candidateIds.map((candidateId) => ({
        voting_code_id: codeData.id,
        candidate_id: candidateId,
      }));

      // 3. Submit votes and update code status sequentially
      const { error: insertError } = await supabase.from("votes").insert(voteInserts);

      if (insertError) {
        console.error("Error submitting votes:", insertError);
        return { error: "Failed to submit votes" };
      }
    }

    const { error: updateError } = await supabase
      .from("voting_codes")
      .update({ status: "used" })
      .eq("id", codeData.id);

    if (updateError) {
      console.error("Error updating voting code status:", updateError);
      // NOTE: Votes were inserted, but code wasn't updated. Ideally we use an RPC here.
      return { error: "Failed to update code status" };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error submitting vote:", error);
    return { error: "An unexpected error occurred" };
  }
}
