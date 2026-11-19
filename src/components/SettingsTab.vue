<script setup lang="ts">
import { ref } from 'vue'
import type { DailyRecord, Reminder } from '../types/fitness'

const props = defineProps<{
  apiKey: string
  phase: 1 | 2
  history: Record<string, DailyRecord>
  reminders: Reminder[]
  notifPermission: NotificationPermission
}>()

const emit = defineEmits<{
  (e: 'update:apiKey', value: string): void
  (e: 'request-permission'): void
  (
    e: 'import-backup',
    payload: {
      phase?: 1 | 2
      history: Record<string, DailyRecord>
      reminders?: Reminder[]
    }
  ): void
}>()

const statusMessage = ref<{ type: 'success' | 'error'; text: string } | null>(null)

function exportBackup() {
  const backupData = {
    app: 'FitCoach AI',
    exportedAt: new Date().toISOString(),
    phase: props.phase,
    history: props.history,
    reminders: props.reminders
  }

  const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateStr = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `fitcoach-backup-${dateStr}.json`
  link.click()
  URL.revokeObjectURL(url)

  statusMessage.value = {
    type: 'success',
    text: `Backup berhasil diunduh (fitcoach-backup-${dateStr}.json).`
  }
}

function handleImportFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result as string)
      if (!parsed || typeof parsed.history !== 'object') {
        throw new Error('Format file backup tidak valid.')
      }

      emit('import-backup', {
        phase: parsed.phase === 1 || parsed.phase === 2 ? parsed.phase : undefined,
        history: parsed.history,
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : undefined
      })

      statusMessage.value = {
        type: 'success',
        text: `Berhasil memulihkan ${Object.keys(parsed.history).length} hari riwayat latihan & nutrisi!`
      }
    } catch (err: any) {
      statusMessage.value = {
        type: 'error',
        text: err.message || 'Gagal membaca file JSON.'
      }
    } finally {
      ;(event.target as HTMLInputElement).value = ''
    }
  }
  reader.readAsText(file)
}
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <!-- Gemini API Key -->
    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
      <label class="text-xs font-bold text-slate-300">Gemini API Key (Google AI Studio)</label>
      <input
        :value="apiKey"
        @input="emit('update:apiKey', ($event.target as HTMLInputElement).value)"
        type="password"
        placeholder="AIzaSy..."
        class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm"
      />
      <p class="text-[11px] text-slate-400">Disimpan lokal di browser HP kamu saja (tidak ikut ter-export di file backup).</p>
    </div>

    <!-- Notifikasi Pengingat -->
    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-3">
      <div class="flex justify-between items-center">
        <h3 class="font-bold text-sm">Notifikasi Pengingat</h3>
        <button
          @click="emit('request-permission')"
          class="text-xs px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 font-semibold"
        >
          {{ notifPermission === 'granted' ? 'Izin Aktif ✓' : 'Aktifkan Izin' }}
        </button>
      </div>

      <div v-for="rem in reminders" :key="rem.id" class="flex items-center justify-between gap-2 py-2 border-t border-slate-700/60">
        <div class="flex-1">
          <p class="text-xs font-medium text-slate-200">{{ rem.label }}</p>
          <input v-model="rem.time" type="time" class="mt-1 bg-slate-900 text-xs px-2 py-1 rounded border border-slate-700" />
        </div>
        <input v-model="rem.enabled" type="checkbox" class="w-4 h-4 accent-emerald-500" />
      </div>
    </div>

    <!-- Backup & Restore JSON -->
    <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-3">
      <div>
        <h3 class="font-bold text-sm text-white">Backup & Restore Data</h3>
        <p class="text-[11px] text-slate-400 mt-0.5">
          Simpan seluruh riwayat berat badan, kalori, dan progres push-up ke file JSON agar aman saat ganti HP atau hapus cache.
        </p>
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        <button
          @click="exportBackup"
          class="py-2.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 font-semibold text-xs transition"
        >
          ↓ Export JSON
        </button>

        <label
          class="py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 font-semibold text-xs text-center cursor-pointer transition"
        >
          ↑ Import JSON
          <input type="file" accept="application/json,.json" class="hidden" @change="handleImportFile" />
        </label>
      </div>

      <p
        v-if="statusMessage"
        class="text-xs p-2.5 rounded-xl"
        :class="
          statusMessage.type === 'success'
            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
        "
      >
        {{ statusMessage.text }}
      </p>
    </div>
  </main>
</template>