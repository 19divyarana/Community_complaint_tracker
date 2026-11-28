import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { readCache } from "../cache";
import { toast } from "../toast";

/**
 * Cached query:
 *  1. shows last saved data from localStorage instantly (initialData)
 *  2. refetches in background when stale (staleTime)
 *  3. shared by every component using the same key (no duplicate requests)
 */
function useCachedQuery(key, queryFn, options = {}) {
  const [cached] = useState(() => readCache(key));
  return useQuery({
    queryKey: key,
    queryFn,
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.at,
    ...options,
  });
}

export const useCommunities = () =>
  useCachedQuery(["communities"], () => api("/auth/communities"), { staleTime: 5 * 60_000 });

export const useFeed = (communityId, enabled = true) =>
  useCachedQuery(["feed", communityId], () => api("/complaints"), {
    enabled, staleTime: 20_000, refetchInterval: 30_000, // gentle "live" updates, paused in background tabs
  });

export const useMine = (email, enabled = true) =>
  useCachedQuery(["mine", email], () => api("/complaints/my"), { enabled, staleTime: 20_000 });

// ---------- helpers that update every cached list at once ----------
const isList = (q) => q.queryKey[0] === "feed" || q.queryKey[0] === "mine";
const patch = (qc, updated) =>
  qc.setQueriesData({ predicate: isList }, (old) => old?.map((c) => (c.id === updated.id ? updated : c)));

// ---------- mutations ----------
export function useUpvote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api(`/complaints/${id}/upvote`, { method: "POST" }),
    // optimistic: the heart flips instantly, rolled back if the server says no
    onMutate: async (id) => {
      await qc.cancelQueries({ predicate: isList });
      const snapshot = qc.getQueriesData({ predicate: isList });
      qc.setQueriesData({ predicate: isList }, (old) => old?.map((c) =>
        c.id === id ? { ...c, upvotedByMe: !c.upvotedByMe, upvotes: c.upvotes + (c.upvotedByMe ? -1 : 1) } : c));
      return { snapshot };
    },
    onError: (e, id, ctx) => { ctx?.snapshot.forEach(([k, d]) => qc.setQueryData(k, d)); toast(e.message, "err"); },
    onSuccess: (u) => patch(qc, u),
  });
}

function useAction(fn, okMsg) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (u) => { patch(qc, u); if (okMsg) toast(okMsg); },
    onError: (e) => toast(e.message, "err"),
  });
}
export const useComment = () => useAction(({ id, message }) => api(`/complaints/${id}/comments`, { method: "POST", body: { message } }));
export const useStatus = () => useAction(({ id, status }) => api(`/complaints/${id}/status`, { method: "PATCH", body: { status } }), "Status updated");
export const useReanalyze = () => useAction((id) => api(`/complaints/${id}/reanalyze`, { method: "POST" }), "AI analysis refreshed ✨");

export function useDelete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api(`/complaints/${id}`, { method: "DELETE" }),
    onSuccess: (_, id) => { qc.setQueriesData({ predicate: isList }, (old) => old?.filter((c) => c.id !== id)); toast("Complaint deleted"); },
    onError: (e) => toast(e.message, "err"),
  });
}

export function useCreate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData) => api("/complaints", { method: "POST", form: formData }),
    onSuccess: (c) => {
      qc.setQueriesData({ predicate: isList }, (old) => (old ? [c, ...old] : old));
      toast("Complaint submitted 🎉");
    },
    onError: (e) => toast(e.message, "err"),
  });
}
