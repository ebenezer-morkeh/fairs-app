import { supabase } from "../lib/supabase";
import type { ExpenseGroup, NewExpenseGroup } from "../types/group";

export async function getGroups(): Promise<ExpenseGroup[]> {
  const { data, error } = await supabase
    .from("expense_groups")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}

export async function createGroup(
  group: NewExpenseGroup,
): Promise<ExpenseGroup> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error("You are not signed in to Supabase.");
  }

  const { data, error } = await supabase
    .from("expense_groups")
    .insert({
      ...group,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
