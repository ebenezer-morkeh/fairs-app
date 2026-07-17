import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

let sessionPromise: Promise<Session> | null = null;

async function getOrCreateSession(): Promise<Session> {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    throw sessionError;
  }

  if (session) {
    return session;
  }

  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) {
    throw error;
  }

  if (!data.session) {
    throw new Error("Supabase did not create a session");
  }

  return data.session;
}

export function ensureAnonymousSession(): Promise<Session> {
  if (!sessionPromise) {
    sessionPromise = getOrCreateSession().catch((error) => {
      sessionPromise = null;
      throw error;
    });
  }

  return sessionPromise;
}
