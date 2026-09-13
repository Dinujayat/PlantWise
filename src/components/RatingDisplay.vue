<script setup>
import { ref, onMounted } from 'vue'
import { fetchRatings } from '@/services/ratingService'

const props = defineProps({
  eventId: { type: String, required: true }
})

const average = ref(0)
const count = ref(0)

onMounted(async () => {
  const result = await fetchRatings(props.eventId)
  average.value = result.average
  count.value = result.count
})
</script>

<template>
  <div class="small">
    <i
      v-for="star in 5"
      :key="star"
      :class="star <= Math.round(average) ? 'bi bi-star-fill' : 'bi bi-star'"
      class="text-warning"
    ></i>
    <span class="text-body-secondary ms-2">
      {{ count ? `${average.toFixed(1)} (${count})` : 'No ratings yet' }}
    </span>
  </div>
</template>