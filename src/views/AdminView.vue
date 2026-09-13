<script setup>
import { ref, computed, onMounted } from 'vue'
import { fetchEventReport } from '@/services/ratingService'

const rows = ref([])
const loading = ref(true)

onMounted(async () => {
  rows.value = await fetchEventReport()
  loading.value = false
})

const sorted = computed(() =>
  [...rows.value].sort((a, b) => b.average - a.average)
)

const totalRatings = computed(() =>
  rows.value.reduce((sum, r) => sum + r.count, 0)
)

const overallAverage = computed(() => {
  const weighted = rows.value.reduce((sum, r) => sum + r.average * r.count, 0)
  return totalRatings.value ? weighted / totalRatings.value : 0
})
</script>

<template>
  <div class="container py-5">
    <h1 class="h3 mb-4">Event ratings report</h1>

    <p v-if="loading" class="text-body-secondary">Loading report...</p>

    <div v-else>
      <p class="text-body-secondary">
        {{ totalRatings }} ratings across {{ rows.length }} events.
        Overall average {{ overallAverage.toFixed(2) }}.
      </p>

      <table class="table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Suburb</th>
            <th>Date</th>
            <th class="text-end">Average</th>
            <th class="text-end">Ratings</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in sorted" :key="row.id">
            <td>{{ row.title }}</td>
            <td>{{ row.suburb }}</td>
            <td>{{ row.date }}</td>
            <td class="text-end">{{ row.count ? row.average.toFixed(1) : '—' }}</td>
            <td class="text-end">{{ row.count }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>