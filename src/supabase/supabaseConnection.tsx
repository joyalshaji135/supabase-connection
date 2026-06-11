import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

console.log(supabaseUrl, supabaseKey, "supabase");

export const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;