<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

import RatingStars from '@/components/RatingStars.vue'
import { getEvent } from '@/services/eventService'
import { isRegistered, registerForEvent } from '@/services/registrationService'
import { user, username, isLoggedIn, authReady } from '@/stores/auth'
import { sendConfirmationEmail } from '@/services/emailService'

const route = useRoute()
const event = ref(null)
const loading = ref(true)

const registered = ref(false) 
// the text shown after the registration button is clicked.
const message = ref('')

async function loadEvent(id) {
  loading.value = true
  message.value = ''
  event.value = await getEvent(id)

  // wait to know who is logged in before checking if they are registered for this event.
  await authReady
  if (event.value && user.value) {
    registered.value = await isRegistered(id, user.value.uid)
  }

  loading.value = false
}

async function handleRegister() {
  // funciton for registering the user for the event. If successful, 
  // it decrements the spots left and sets registered to true.
  try {
    await registerForEvent(event.value.id, user.value.uid, username.value, user.value.email)
    event.value.spotsLeft--
    registered.value = true
    message.value = "You're registered!"
  } catch (error) {
    console.error(error)
    message.value = 'Could not register. The event might be full.'
    return
  }

  // send a confirmation email to the user. keeping this separate from the registration process so that if the email fails, the user is still registered.
  try {
    await sendConfirmationEmail(event.value)
    message.value = "You're registered! A confirmation email is on its way."
  } catch (error) {
    console.error(error)
    message.value = "You're registered! However, we could not send a confirmation email."
  }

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
      <div class="my-4">
      <RouterLink v-if="!isLoggedIn" to="/login" class="btn btn-plantwise">Log in to register</RouterLink>
      
      <p v-else-if="registered" class="text-success mb-0">
        You're registered for this event. <RouterLink to="/my-events">View my events</RouterLink>
      </p>
      <button v-else class="btn btn-plantwise" :disabled="event.spotsLeft <= 0" @click="handleRegister">
        {{ event.spotsLeft > 0 ? 'Register' : 'Event full' }}
      </button>
      <p v-if="message" class="small mt-2" role="status">{{ message }}</p>
      </div>
      
      <hr class="my-4">

      <h2 class="h6">Rate this event</h2>
      <RatingStars :event-id="event.id" />
    </div>
  </div>
</template>