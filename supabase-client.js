
/* =========================================================
   1. CONNEXION À SUPABASE
========================================================= */

const SUPABASE_URL = "https://tpytukqjjbqmoubgpfkx.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_sDCXrUfN_3-V2jthShFVCQ_-k4T4CvJ";

const clientSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
