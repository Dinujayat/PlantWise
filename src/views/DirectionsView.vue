<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { getAllEvents } from '@/services/eventService'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

const route = useRoute()
const events = ref([])
const index = ref(0)
const trip = ref(null)
const error = ref('')

let map
let userLocation
let eventMarker

// runs once the user's location is available.
async function start(position) {
  userLocation = new mapboxgl.LngLat(position.coords.longitude, position.coords.latitude)

  // upcoming events, closest to the user first
  const today = new Date().toLocaleDateString('en-CA')
  const allEvents = await getAllEvents()
  events.value = allEvents
    .filter((event) => event.lat && event.date >= today)
    .sort((a, b) => userLocation.distanceTo(new mapboxgl.LngLat(a.lng, a.lat)) - userLocation.distanceTo(new mapboxgl.LngLat(b.lng, b.lat)))

  // start with the event the user clicked on
  index.value = events.value.findIndex((event) => event.id === route.params.id)
  if (index.value === -1) index.value = 0

  // blue pin for the user, green pin for the event, and the route line
  new mapboxgl.Marker({ color: '#0d6efd' }).setLngLat(userLocation).addTo(map)
  eventMarker = new mapboxgl.Marker({ color: '#1f7a4d' }).setLngLat(userLocation).addTo(map)
  map.addSource('route', { type: 'geojson', data: { type: 'LineString', coordinates: [] } })
  map.addLayer({ id: 'route', type: 'line', source: 'route', paint: { 'line-color': '#1f7a4d', 'line-width': 5 } })

  showRoute()
}

// get the walking route from mapbox and draw it
async function showRoute() {
  const event = events.value[index.value]
  const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${userLocation.lng},${userLocation.lat};${event.lng},${event.lat}?geometries=geojson&access_token=${mapboxgl.accessToken}`

  const res = await fetch(url)
  const data = await res.json()
  const best = data.routes[0]

  trip.value = {
    km: (best.distance / 1000).toFixed(1),
    mins: Math.round(best.duration / 60)
  }

  eventMarker.setLngLat([event.lng, event.lat])
  map.getSource('route').setData(best.geometry)
  map.fitBounds(new mapboxgl.LngLatBounds().extend(userLocation).extend([event.lng, event.lat]), { padding: 80 })
}

function nextEvent() {
  index.value = (index.value + 1) % events.value.length
  showRoute()
}

onMounted(() => {
  map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/streets-v12',
    center: [144.9631, -37.8136],
    zoom: 10
  })

  // once the map is ready, ask for the user's location
  map.on('load', () => {
    navigator.geolocation.getCurrentPosition(start, () => {
      error.value = 'Please allow location access and refresh to see directions.'
    })
  })
})

onUnmounted(() => map.remove())
</script>

<template>
  <div class="container py-4">
    <h1 class="h3 mb-3">Directions</h1>

    <div v-if="error" class="alert alert-warning" role="alert">{{ error }}</div>

    <div v-if="trip" class="mb-3">
      <h2 class="h5">
        <RouterLink :to="`/events/${events[index].id}`">{{ events[index].title }}</RouterLink>
      </h2>
      <p aria-live="polite">{{ events[index].suburb }} · {{ trip.km }} km · {{ trip.mins }} min walk</p>
      <button class="btn btn-outline-secondary" :disabled="events.length < 2" @click="nextEvent">
        Show next closest event
      </button>
    </div>

    <div id="map" role="img" aria-label="Map showing the walking route to the event"></div>
  </div>
</template>

<style scoped>
#map {
  height: 60vh;
  border-radius: 0.5rem;
}
</style>