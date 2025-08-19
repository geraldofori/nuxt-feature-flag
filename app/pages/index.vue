<script setup lang="ts">
import { FLAGS_CONFIG } from "~/utils/config";
import { useFeatureFlags } from "~/composables/useFeatureFlags";
import type { FeatureFlag } from "~/types";

const { user, getIsFlagEnabled } = useFeatureFlags();
const flags: FeatureFlag[] = FLAGS_CONFIG;
const isEnabled = (name: string) => getIsFlagEnabled(name).value;
</script>

<template>
  <div class="space-y-6 p-6">
    <h1 class="text-2xl font-semibold">Feature Flags Demo</h1>

    <section class="space-y-3">
      <h2 class="text-xl font-medium">User</h2>
      <div class="rounded-lg border border-gray-200 bg-white p-4">
        <div class="grid [grid-template-columns:120px_1fr] py-1.5">
          <span class="text-gray-500">Name:</span>
          <span>{{ user.name }}</span>
        </div>
        <div class="grid [grid-template-columns:120px_1fr] py-1.5">
          <span class="text-gray-500">Email:</span>
          <span>{{ user.email }}</span>
        </div>
        <div class="grid [grid-template-columns:120px_1fr] py-1.5">
          <span class="text-gray-500">Role:</span>
          <span>{{ user.role.name }}</span>
        </div>
        <div class="grid [grid-template-columns:120px_1fr] py-1.5">
          <span class="text-gray-500">Permissions:</span>
          <span>{{ user.permissions.join(", ") }}</span>
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-xl font-medium">Flags</h2>
      <div
        class="grid [grid-template-columns:repeat(auto-fill,minmax(220px,1fr))] gap-4"
      >
        <div
          v-for="flag in flags"
          :key="flag.name"
          :class="[
            'rounded-xl border bg-white p-4 shadow-sm',
            isEnabled(flag.name) ? 'border-emerald-500' : 'border-red-500',
          ]"
        >
          <div class="mb-2 flex items-center justify-between">
            <h3 class="text-base font-medium">{{ flag.name }}</h3>
            <span
              :class="[
                'rounded-full px-2 py-0.5 text-xs',
                isEnabled(flag.name)
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-red-100 text-red-800',
              ]"
            >
              {{ isEnabled(flag.name) ? "Enabled" : "Disabled" }}
            </span>
          </div>
          <p class="mb-1.5 text-gray-700">{{ flag.description || "—" }}</p>
          <p v-if="flag.rolloutPercentage" class="m-0 text-xs text-gray-500">
            Rollout: {{ flag.rolloutPercentage }}%
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
