<script setup>
import RatingDisplay from '@/components/RatingDisplay.vue'
import ImpactSection from '@/components/ImpactSection.vue'
import { ref, computed, onMounted } from 'vue'
import { getAllEvents } from '@/services/eventService'
import { useRouter } from 'vue-router'
import AutoComplete from 'primevue/autocomplete'

const events = ref([]) 
const loading = ref(true)
const suburb = ref('')
const searchError = ref('')

const router = useRouter()
// suburb suggestions for the search bar 
const suburbs = computed(() => [...new Set(futureEvents.value.map((event) => event.suburb))].sort())

const suggestions = ref([])

// PrimeVue calls this as the user types - event.query is what they've typed
function searchSuburbs(event) {
  const typed = event.query.toLowerCase()
  suggestions.value = suburbs.value.filter((s) => s.toLowerCase().includes(typed))
}

onMounted(async () => { 
  events.value = await getAllEvents()
  loading.value = false 
})

const today = new Date().toLocaleDateString('en-CA')

// events that haven't happened yet
const futureEvents = computed(() => events.value.filter((event) => event.date >= today))

const upcomingEvents = computed(() => {
  // filter is a built in function - runs for each item in array and makes a new array containing whatever meets the the condition
  const available = futureEvents.value.filter(event => event.spotsLeft > 0)
  // substracting the dates gives the difference in milli seconds, if negative value 'a' comes first, if positive 'b' 
  const sorted = available.sort((a, b) => new Date(a.date) - new Date(b.date))
  return sorted.slice(0, 3)
})

function findEvents() {
  searchError.value = ''
  const match = suburbs.value.find((s) => s.toLowerCase() === suburb.value.trim().toLowerCase())

  if (!match) {
    searchError.value = 'No upcoming events in that suburb yet. Pick one from the list.'
    return
  }

  router.push({ path: '/events', query: { suburb: match } })
}

</script>

<template>
  <section class="banner-section text-center text-white py-5">
    <div class="banner-overlay"></div>
    <div class="container position-relative py-5">
      <h1 class="display-5 fw-bold mb-3">Plant a tree where it's needed most</h1>
      <p class="lead mb-4">Join community planting days across Melbourne</p>

      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
            <form class="d-flex search-box" role="search" @submit.prevent="findEvents">
            <label for="suburb-search" class="visually-hidden">Your suburb</label>
            <AutoComplete
              v-model="suburb"
              :suggestions="suggestions"
              @complete="searchSuburbs"
              inputId="suburb-search"
              placeholder="Enter your suburb"
              fluid
            />
            <button class="btn btn-plantwise btn-lg rounded-start-0" type="submit">Find events</button>
          </form>
          <p v-if="searchError" class="fw-semibold mt-2 mb-0" role="alert">{{ searchError }}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="container py-5">
  <h2 class="h4 mb-4">Upcoming events</h2>

  <div v-if="loading" class="text-body-secondary">Loading events...</div>

  <div v-else class="row g-4">

    <div v-for="event in upcomingEvents" :key="event.id" class="col-12 col-sm-6 col-lg-4">
      <RouterLink :to="`/events/${event.id}`" class="text-decoration-none text-body">
        <div class="card h-100">
          <div class="card-body">
            <p class="text-body-secondary small mb-1">{{ event.date }}</p>
            <h3 class="h6">{{ event.title }}</h3>
            <p class="text-body-secondary small mb-0">{{ event.suburb }} - {{ event.spotsLeft }}  spots left</p>
            <RatingDisplay :event-id="event.id" />
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</section>
<ImpactSection />
</template>

<style scoped>
.banner-section {
  position: relative;
  background-image: url('@/assets/banner-landscape.svg');
  background-size: cover;
  background-position: center;
}

.banner-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 110, 59, 0.328);
}

/* make the PrimeVue input fill the space and join onto the button */
.search-box :deep(.p-autocomplete) {
  flex: 1;
}

.search-box :deep(.p-autocomplete-input) {
  font-size: 1.25rem;
  padding: 0.5rem 1rem;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

</style>