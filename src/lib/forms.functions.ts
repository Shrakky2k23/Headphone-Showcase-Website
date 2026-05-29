import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const emailSchema = z.string().trim().email("Invalid email").max(255);

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ email: emailSchema }).parse(input))
  .handler(async ({ data }) => {
    const { error } = await supabaseAdmin
      .from("newsletter_subscribers")
      .insert({ email: data.email });
    if (error && !error.message.includes("duplicate")) {
      console.error("Newsletter error:", error);
      return { ok: false, error: "Could not subscribe. Try again." };
    }
    return { ok: true };
  });

export const createPreorder = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        name: z.string().trim().min(1).max(100),
        email: emailSchema,
        tier: z.enum(["Essentials", "Signature", "Studio Pro"]),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { error } = await supabaseAdmin.from("preorders").insert(data);
    if (error) {
      console.error("Preorder error:", error);
      return { ok: false, error: "Could not place pre-order. Try again." };
    }
    return { ok: true };
  });

export const sendContact = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        name: z.string().trim().min(1).max(100),
        email: emailSchema,
        message: z.string().trim().min(1).max(2000),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { error } = await supabaseAdmin.from("contact_messages").insert(data);
    if (error) {
      console.error("Contact error:", error);
      return { ok: false, error: "Could not send message. Try again." };
    }
    return { ok: true };
  });
