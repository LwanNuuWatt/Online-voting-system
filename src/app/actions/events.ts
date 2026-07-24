"use server";

import { createClient } from "@/lib/supabase/server";
import crypto from "crypto";

export async function createEvent(formData: FormData) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const startDate = formData.get("startDate") as string;
    const endDate = formData.get("endDate") as string;
    const bannerFile = formData.get("banner") as File | null;
    const categoriesJson = formData.get("categories") as string | null;

    if (!title || !startDate || !endDate) {
      return { error: "Missing required fields" };
    }

    let banner_url = null;
    if (bannerFile && bannerFile.size > 0) {
      const fileExt = bannerFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('event-images')
        .upload(`banners/${fileName}`, bannerFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadData) {
        const { data: publicUrlData } = supabase.storage
          .from('event-images')
          .getPublicUrl(`banners/${fileName}`);
        banner_url = publicUrlData.publicUrl;
      } else {
        console.error("Storage upload error:", uploadError);
        // Optional: fail or just continue without banner
      }
    }

    const { data, error } = await supabase
      .from("events")
      .insert([
        {
          title,
          description,
          start_date: startDate,
          end_date: endDate,
          banner_url,
          created_by: user.id,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating event:", error);
      return { error: "Failed to create event" };
    }

    // Insert categories if provided
    if (categoriesJson && data) {
      try {
        const categories = JSON.parse(categoriesJson);
        if (Array.isArray(categories) && categories.length > 0) {
          const catInserts = categories.map((name: string) => ({
            event_id: data.id,
            name
          }));
          const { error: catError } = await supabase.from('categories').insert(catInserts);
          if (catError) {
            console.error("Error inserting categories:", catError);
          }
        }
      } catch (e) {
        console.error("Error parsing categories:", e);
      }
    }


    return { data };
  } catch (error) {
    console.error("Unexpected error creating event:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function getEvents() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("created_by", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching events:", error);
      return { error: "Failed to fetch events" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error fetching events:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function getEventById(id: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        categories (
          *,
          candidates (*)
        )
      `)
      .eq("id", id)
      .eq("created_by", user.id)
      .single();

    if (error) {
      console.error("Error fetching event:", error);
      return { error: "Failed to fetch event" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error fetching event:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function addCategory(eventId: string, name: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    // Verify ownership
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id")
      .eq("id", eventId)
      .eq("created_by", user.id)
      .single();

    if (eventError || !event) {
      return { error: "Event not found or unauthorized" };
    }

    const { data, error } = await supabase
      .from("categories")
      .insert([{ event_id: eventId, name }])
      .select()
      .single();

    if (error) {
      console.error("Error adding category:", error);
      return { error: `Failed to add category: ${error.message}` };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error adding category:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function addCandidate(formData: FormData) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const eventId = formData.get("eventId") as string;
    const categoryId = formData.get("categoryId") as string;
    const name = formData.get("name") as string;
    const candidateNumber = formData.get("candidateNumber") as string;
    const bio = formData.get("bio") as string;
    const imageFile = formData.get("image") as File | null;

    if (!eventId || !categoryId || !name) {
      return { error: "Missing required fields" };
    }

    // Verify ownership
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id")
      .eq("id", eventId)
      .eq("created_by", user.id)
      .single();

    if (eventError || !event) {
      return { error: "Event not found or unauthorized" };
    }

    let photo_url = null;
    if (imageFile && imageFile.size > 0) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { data: uploadData } = await supabase.storage
        .from('event-images')
        .upload(`candidates/${fileName}`, imageFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadData) {
        const { data: publicUrlData } = supabase.storage
          .from('event-images')
          .getPublicUrl(`candidates/${fileName}`);
        photo_url = publicUrlData.publicUrl;
      }
    }

    const { data, error } = await supabase
      .from("candidates")
      .insert([
        {
          event_id: eventId,
          category_id: categoryId,
          name,
          candidate_number: candidateNumber,
          bio,
          photo_url,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding candidate:", error);
      return { error: `Failed to add candidate: ${error.message}` };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error adding candidate:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function generateVotingCodes(eventId: string, count: number) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    // Verify ownership
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id")
      .eq("id", eventId)
      .eq("created_by", user.id)
      .single();

    if (eventError || !event) {
      return { error: "Event not found or unauthorized" };
    }

    const codes = [];
    const inserts = [];

    for (let i = 0; i < count; i++) {
      const code = crypto.randomInt(100000, 999999).toString(); // 6 digits
      codes.push(code);
      inserts.push({
        event_id: eventId,
        code: code,
        code_hash: code, // saving raw code as requested
        status: "active",
      });
    }

    const { error } = await supabase.from("voting_codes").insert(inserts);

    if (error) {
      console.error("Error generating voting codes:", error);
      return { error: `Failed to generate voting codes: ${error.message}` };
    }

    return { data: codes };
  } catch (error) {
    console.error("Unexpected error generating voting codes:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function getEventAnalytics(eventId: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    // Verify ownership
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id, title")
      .eq("id", eventId)
      .eq("created_by", user.id)
      .single();

    if (eventError || !event) {
      return { error: "Event not found or unauthorized" };
    }

    // Get categories and candidates with their vote counts
    const { data: categories, error: categoriesError } = await supabase
      .from("categories")
      .select(`
        id, name,
        candidates (
          id, name, candidate_number, photo_url,
          votes (count)
        )
      `)
      .eq("event_id", eventId);

    if (categoriesError) {
      console.error("Error fetching analytics:", categoriesError);
      return { error: "Failed to fetch analytics" };
    }

    return { data: { event, categories } };
  } catch (error) {
    console.error("Unexpected error fetching analytics:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteEvent(id: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", id)
      .eq("created_by", user.id);

    if (error) {
      console.error("Error deleting event:", error);
      return { error: "Failed to delete event" };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error deleting event:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function updateEvent(id: string, formData: FormData) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const startDate = formData.get("startDate") as string;
    const endDate = formData.get("endDate") as string;

    if (!title || !startDate || !endDate) {
      return { error: "Missing required fields" };
    }

    const { data, error } = await supabase
      .from("events")
      .update({
        title,
        description,
        start_date: startDate,
        end_date: endDate,
      })
      .eq("id", id)
      .eq("created_by", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating event:", error);
      return { error: "Failed to update event" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error updating event:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function sendNotification(eventId: string, message: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    // Verify ownership
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id")
      .eq("id", eventId)
      .eq("created_by", user.id)
      .single();

    if (eventError || !event) {
      return { error: "Event not found or unauthorized" };
    }

    const { error } = await supabase
      .from("notifications")
      .insert([
        {
          event_id: eventId,
          message,
          type: "info",
        },
      ]);

    if (error) {
      console.error("Error sending notification:", error);
      return { error: "Failed to send notification" };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error sending notification:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function updateEventStatus(eventId: string, status: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { data, error } = await supabase
      .from("events")
      .update({ voting_status: status })
      .eq("id", eventId)
      .eq("created_by", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating event status:", error);
      return { error: `Failed to update event status: ${error.message}` };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error updating event status:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteCategory(categoryId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);

    if (error) return { error: `Failed to delete category: ${error.message}` };
    return { success: true };
  } catch (error) {
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteCandidate(candidateId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const { error } = await supabase
      .from("candidates")
      .delete()
      .eq("id", candidateId);

    if (error) return { error: `Failed to delete candidate: ${error.message}` };
    return { success: true };
  } catch (error) {
    return { error: "An unexpected error occurred" };
  }
}

export async function getDashboardStats() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const { data: events } = await supabase
      .from("events")
      .select("id, title, voting_status, created_at")
      .eq("created_by", user.id)
      .order("created_at", { ascending: false })
      .limit(5);

    const { count: totalEvents } = await supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .eq("created_by", user.id);

    const { count: totalVotes } = await supabase
      .from("votes")
      .select("*", { count: "exact", head: true });

    const { count: totalCodes } = await supabase
      .from("voting_codes")
      .select("*", { count: "exact", head: true });

    const { count: usedCodes } = await supabase
      .from("voting_codes")
      .select("*", { count: "exact", head: true })
      .eq("status", "used");

    return {
      data: {
        totalEvents: totalEvents || 0,
        totalVotes: totalVotes || 0,
        totalCodes: totalCodes || 0,
        usedCodes: usedCodes || 0,
        turnoutPct: totalCodes ? Math.round(((usedCodes || 0) / totalCodes) * 100) : 0,
        recentEvents: events || [],
      }
    };
  } catch (error) {
    return { error: "An unexpected error occurred" };
  }
}

export async function generateNotificationMessage(eventId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const { data: categories } = await supabase
      .from("categories")
      .select(`id, name, candidates (id, name, votes (count))`)
      .eq("event_id", eventId);

    if (!categories) return { error: "Could not load event data" };

    const { generateText } = await import("ai");
    const { google } = await import("@ai-sdk/google");

    const { text } = await generateText({
      model: google("gemini-2.0-flash"),
      system: "You are an engaging event host. Write a short, exciting announcement for a live voting event (max 2 sentences). Be energetic and create urgency.",
      prompt: `Current vote standings: ${JSON.stringify(categories.map(c => ({ category: c.name, candidates: c.candidates.map((cd: any) => ({ name: cd.name, votes: cd.votes[0]?.count || 0 })) })))}`
    });

    return { data: text };
  } catch (error) {
    return { error: "Failed to generate message" };
  }
}
