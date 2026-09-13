<script setup>
import { ref, onMounted, computed } from 'vue'
import { user, isLoggedIn, role } from '@/stores/auth'
import { fetchRatings, saveRating, removeRating } from '@/services/ratingService'

const canRate = computed(() => isLoggedIn.value && role.value !== 'admin')

const props = defineProps({
  eventId: { type: String, required: true }
})

const average = ref(0)
const count = ref(0)
const myScore = ref(0)

const load = async () => {
  const result = await fetchRatings(props.eventId)
  average.value = result.average
  count.value = result.count
  const mine = result.scores.find((r) => r.uid === user.value?.uid)
  myScore.value = mine ? mine.score : 0
}

onMounted(load)

const rate = async (score) => {
    if (score === myScore.value) { 
        await removeRating(props.eventId, user.value.uid) 
    } 
    else { 
        await saveRating(props.eventId, user.value.uid, score) 
    } 
    await load()
}
</script>

<template>
  <div>
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      class="star"
      :disabled="!canRate"
      @click="rate(star)"
    >
      <i :class="star <= myScore ? 'bi bi-star-fill' : 'bi bi-star'"></i>
    </button>

    <span class="small text-body-secondary ms-2">
      {{ count ? `${average.toFixed(1)} (${count})` : 'No ratings yet' }}
    </span>

    <p v-if="isLoggedIn && !canRate" class="small text-body-secondary mt-1"> Admins can view ratings but not submit them. </p> 
    <p v-else-if="!isLoggedIn" class="small text-body-secondary mt-1"> 
        <RouterLink to="/login">Log in</RouterLink> to rate this event. 
    </p>
  </div>
</template>

<style scoped>
.star {
  background: none;
  border: none;
  padding: 0 2px;
  font-size: 1.1rem;
  color: #e0a800;
}
</style>