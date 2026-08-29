<script setup>
import { ref } from 'vue'

const formData = ref({ username: '', password: '' })
const errors = ref({ username: null, password: null })
const submitted = ref(false)

const validateUsername = (blur) => {
  if (formData.value.username.trim() === '') {
    if (blur) errors.value.username = 'Enter your username.'
  } else {
    errors.value.username = null
  }
}

const validatePassword = (blur) => {
  if (formData.value.password.length < 8) {
    if (blur) errors.value.password = 'Password must be at least 8 characters.'
  } else {
    errors.value.password = null
  }
}

const submitForm = () => {
  validateUsername(true)
  validatePassword(true)

  const hasErrors = Object.values(errors.value).some((m) => m !== null)
  if (hasErrors) return

  submitted.value = true
}
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-6 col-lg-5">

        <h1 class="h3 mb-4">Log in</h1>

        <div v-if="submitted" class="alert alert-success" role="alert">
          Logged in as {{ formData.username }}.
        </div>

        <form v-else novalidate @submit.prevent="submitForm">

          <div class="mb-3">
            <label for="loginUsername" class="form-label">Username</label>
            <input
              id="loginUsername"
              v-model="formData.username"
              type="text"
              class="form-control"
              @blur="() => validateUsername(true)"
              @input="() => validateUsername(false)"
            >
            <div v-if="errors.username" class="text-danger small mt-1">{{ errors.username }}</div>
          </div>

          <div class="mb-4">
            <label for="loginPassword" class="form-label">Password</label>
            <input
              id="loginPassword"
              v-model="formData.password"
              type="password"
              class="form-control"
              @blur="() => validatePassword(true)"
              @input="() => validatePassword(false)"
            >
            <div v-if="errors.password" class="text-danger small mt-1">{{ errors.password }}</div>
          </div>

          <button type="submit" class="btn btn-plantwise w-100">Log in</button>

          <p class="text-center small mt-3 mb-0">
            New here? <RouterLink to="/register">Create an account</RouterLink>
          </p>

        </form>

      </div>
    </div>
  </div>
</template>