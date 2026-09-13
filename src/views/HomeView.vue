<script setup>
import RatingDisplay from '@/components/RatingDisplay.vue'
import { ref, computed, onMounted } from 'vue'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/firebase/init'

const events = ref([]) 
const loading = ref(true)

onMounted(async () => { 
  // getDocs is a function that returns a promise, so we need to await it 
  const snapshot = await getDocs(collection(db, 'events')) 
  events.value = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) 
  loading.value = false 
})

const upcomingEvents = computed(() => {
  // filter is a built in function - runs for each item in array and makes a new array containing whatever meets the the condition
  const available = events.value.filter(event => event.spotsLeft > 0)
  // substracting the dates gives the difference in milli seconds, if negative value 'a' comes first, if positive 'b' 
  const sorted = available.sort((a, b) => new Date(a.date) - new Date(b.date))
  return sorted.slice(0, 3)
})

</script>

<template>
  <section class="banner-section text-center text-white py-5">
    <div class="banner-overlay"></div>
    <div class="container position-relative py-5">
      <h1 class="display-5 fw-bold mb-3">Plant a tree where it's needed most</h1>
      <p class="lead mb-4">Join community planting days across Melbourne</p>

      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
          <div class="input-group input-group-lg">
            <input type="text" class="form-control" placeholder="Enter your suburb" aria-label="Enter your suburb">
            <button class="btn btn-plantwise" type="button">Find events</button>
          </div>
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
</style>