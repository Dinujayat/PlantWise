<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getAllEvents } from '@/services/eventService'

const route = useRoute()
const events = ref([])
const loading = ref(true)

// the suburb from the URL 
const suburb = computed(() => route.query.suburb || '')

const today = new Date().toLocaleDateString('en-CA')

// upcoming events in this suburb, soonest first
const suburbEvents = computed(() =>
  events.value
    .filter((event) => event.suburb === suburb.value && event.date >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
)

onMounted(async () => {
  try {
    events.value = await getAllEvents()
  } catch (error) {
    console.error(error)
  }
  loading.value = false
})
</script>

<template>
  <div class="container py-5">
    <RouterLink to="/" class="small">← Search another suburb</RouterLink>
    <h1 class="h3 mt-2 mb-4">Events in {{ suburb }}</h1>

    <p v-if="loading" class="text-body-secondary">Loading events...</p>

    <p v-else-if="suburbEvents.length === 0" class="text-body-secondary">
      No upcoming events in {{ suburb }} yet.
    </p>

    <ul v-else class="list-unstyled d-grid gap-3">
      <li v-for="event in suburbEvents" :key="event.id" class="card">
        <div class="card-body d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <div>
            <p class="text-body-secondary small mb-1">{{ event.date }}</p>
            <h2 class="h6 mb-1">
              <RouterLink :to="`/events/${event.id}`">{{ event.title }}</RouterLink>
            </h2>
            <p class="text-body-secondary small mb-0">
              {{ event.spotsLeft > 0 ? `${event.spotsLeft} spots left` : 'Event full' }}
            </p>
          </div>

          <RouterLink
            :to="`/directions/${event.id}`"
            class="btn btn-plantwise"
            :aria-label="`Directions to ${event.title}`"
          >
            Directions
          </RouterLink>
        </div>
      </li>
    </ul>
  </div>
</template>