-- Security patch (2026-12-30): revoke direct public/anon/authenticated EXECUTE
-- on internal helper functions used by SECURITY DEFINER RPCs.
revoke execute on function public.staff_list_json() from public, anon, authenticated;
revoke execute on function public.meeting_code_ok(text) from public, anon, authenticated;
revoke execute on function public.meeting_common_allow() from public, anon, authenticated;
