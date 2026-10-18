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

  // only keep events in the same suburb as the event the user clicked
  const suburb = allEvents.find((event) => event.id === route.params.id)?.suburb

  const sorted = allEvents
    .filter((event) => event.lat && event.date >= today && event.suburb === suburb)
    .sort((a, b) => userLocation.distanceTo(new mapboxgl.LngLat(a.lng, a.lat)) - userLocation.distanceTo(new mapboxgl.LngLat(b.lng, b.lat)))
    
  // the event the user clicked goes first, then every other event closest first
  const clicked = sorted.filter((event) => event.id === route.params.id)
  const others = sorted.filter((event) => event.id !== route.params.id)
  events.value = [...clicked, ...others]
  index.value = 0

  // blue pin for the user, green pin for the event, and the route line
  new mapboxgl.Marker({ color: '#0d6efd' }).setLngLat(userLocation).addTo(map)
  eventMarker = new mapboxgl.Marker({ color: '#1f7a4d' }).setLngLat(userLocation).addTo(map)
  map.addSource('route', { type: 'geojson', data: { type: 'LineString', coordinates: [] } })
  map.addLayer({ id: 'route', type: 'line', source: 'route', paint: { 'line-color': '#1f7a4d', 'line-width': 5 } })

  showRoute()
}

// ask mapbox for a route to the event (profile is 'walking' or 'driving')
async function getRoute(profile, event) {
  const url = `https://api.mapbox.com/directions/v5/mapbox/${profile}/${userLocation.lng},${userLocation.lat};${event.lng},${event.lat}?geometries=geojson&access_token=${mapboxgl.accessToken}`
  const res = await fetch(url)
  const data = await res.json()
  return data.routes[0]
}

// get the driving and walking routes, then draw the driving one
async function showRoute() {
  const event = events.value[index.value]
  const drive = await getRoute('driving', event)
  const walk = await getRoute('walking', event)

  trip.value = {
    km: (drive.distance / 1000).toFixed(1),
    driveMins: Math.round(drive.duration / 60),
    walkMins: Math.round(walk.duration / 60)
  }

  eventMarker.setLngLat([event.lng, event.lat])
  map.getSource('route').setData(drive.geometry)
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

  // once the map is ready, asking for the user's location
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
        <p aria-live="polite">{{ events[index].suburb }} | {{ trip.km }} km | {{ trip.driveMins }} min drive | {{ trip.walkMins }} min walk</p>
      <button class="btn btn-outline-secondary" :disabled="events.length < 2" @click="nextEvent">
        Show next closest event
      </button>
    </div>

    <div id="map" role="img" aria-label="Map showing the driving route to the event"></div>
  </div>
</template>

<style scoped>
#map {
  height: 60vh;
  border-radius: 0.5rem;
}
</style>