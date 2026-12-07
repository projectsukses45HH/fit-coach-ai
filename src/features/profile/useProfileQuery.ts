import { computed } from "vue";
import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { supabase } from "@/core/supabase";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import type { UserProfile } from "@/shared/types/auth";

export function useProfileQuery() {
  const authStore = useAuthStore();

  return useQuery({
    queryKey: computed(() => ["profile", authStore.userId]),
    enabled: computed(() => !!authStore.userId),
    queryFn: async (): Promise<UserProfile | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authStore.userId!)
        .maybeSingle();

      if (error) throw error;
      return (data as UserProfile) || null;
    },
  });
}

export function useUpdateProfileMutation() {
  const authStore = useAuthStore();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Partial<UserProfile>) => {
      const { data, error } = await supabase
        .from("profiles")
        .update(payload)
        .eq("id", authStore.userId!)
        .select()
        .single();

      if (error) throw error;
      return data as UserProfile;
    },
    onSuccess: (updatedProfile) => {
      qc.setQueryData(["profile", authStore.userId], updatedProfile);
    },
  });
}
