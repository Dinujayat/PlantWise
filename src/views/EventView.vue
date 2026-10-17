<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

import RatingStars from '@/components/RatingStars.vue'
import { getEvent } from '@/services/eventService'

const route = useRoute()
const event = ref(null)
const loading = ref(true)

async function loadEvent(id) {
  loading.value = true
  event.value = await getEvent(id)
  loading.value = false
}

onMounted(() => {
  loadEvent(route.params.id)
})

// Watch for changes in the route parameter and reload the event when it changes.
watch(() => route.params.id, (newId) => {
  loadEvent(newId)
})

</script>

<template>
  <div class="container py-5">
    <p v-if="loading" class="text-body-secondary">Loading...</p>

    <p v-else-if="!event" class="text-body-secondary">Event not found.</p>

    <div v-else>
      <RouterLink to="/" class="btn btn-sm btn-outline-secondary">&larr; Back to home</RouterLink>

      <h1 class="h3 mt-3">{{ event.title }}</h1>
      <p class="text-body-secondary">
        {{ event.date }} &middot; {{ event.suburb }} &middot; {{ event.spotsLeft }} spots left
      </p>
      <p>{{ event.description }}</p>

      <hr class="my-4">

      <h2 class="h6">Rate this event</h2>
      <RatingStars :event-id="event.id" />
    </div>
  </div>
</template>