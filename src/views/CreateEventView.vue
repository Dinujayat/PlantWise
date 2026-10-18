<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AutoComplete from 'primevue/autocomplete'
import { createEvent } from '@/services/eventService'

const router = useRouter()
const token = import.meta.env.VITE_MAPBOX_TOKEN

const title = ref('')
const description = ref('')
const date = ref('')
const capacity = ref(20)
const address = ref('')
const suggestions = ref([])
const error = ref('')

// get address suggestions from mapbox as the organiser types
async function searchAddress(event) {
  const url = `https://api.mapbox.com/search/geocode/v6/forward?q=${event.query}&country=au&limit=5&access_token=${token}`
  const res = await fetch(url)
  const data = await res.json()

  suggestions.value = data.features.map((place) => ({
    label: place.properties.full_address,
    suburb: place.properties.context.locality?.name,
    lng: place.geometry.coordinates[0],
    lat: place.geometry.coordinates[1]
  }))
}

async function handleSubmit() {
  error.value = ''

  // address is an object only if they picked one from the list
  if (!address.value.label) {
    error.value = 'Please pick an address from the suggestions.'
    return
  }

  try {
    const id = await createEvent({
      title: title.value,
      description: description.value,
      date: date.value,
      capacity: capacity.value,
      address: address.value.label,
      suburb: address.value.suburb,
      lat: address.value.lat,
      lng: address.value.lng
    })
    router.push(`/events/${id}`)
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="container py-5" style="max-width: 720px">
    <h1 class="h3 mb-4">Create an event</h1>

    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <form @submit.prevent="handleSubmit">
      <div class="mb-3">
        <label for="title" class="form-label">Event title</label>
        <input id="title" v-model="title" class="form-control" required>
      </div>

      <div class="mb-3">
        <label for="description" class="form-label">Description</label>
        <textarea id="description" v-model="description" class="form-control" rows="3"></textarea>
      </div>

      <div class="mb-3">
        <label for="date" class="form-label">Date</label>
        <input id="date" v-model="date" type="date" class="form-control" required>
      </div>

      <div class="mb-3">
        <label for="capacity" class="form-label">Capacity (10–50)</label>
        <input id="capacity" v-model.number="capacity" type="number" min="10" max="50" class="form-control" required>
      </div>

      <div class="mb-4">
        <label for="address" class="form-label">Address</label>
        <AutoComplete
          v-model="address"
          :suggestions="suggestions"
          optionLabel="label"
          inputId="address"
          fluid
          @complete="searchAddress"
        />
      </div>

      <button type="submit" class="btn btn-plantwise">Create event</button>
    </form>
  </div>
</template>