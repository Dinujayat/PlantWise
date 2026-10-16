<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, signInWithGoogle } from '@/services/authService'

const router = useRouter()

const formData = ref({ email: '', password: '' })
const errors = ref({ email: null, password: null })
const formError = ref(null)
const loading = ref(false)

const validateEmail = (blur) => {
  const email = formData.value.email.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    if (blur) errors.value.email = 'Enter a valid email address.'
  } else {
    errors.value.email = null
  }
}

const validatePassword = (blur) => {
  if (formData.value.password.length < 8) {
    if (blur) errors.value.password = 'Password must be at least 8 characters.'
  } else {
    errors.value.password = null
  }
}

const submitForm = async () => {
  formError.value = null
  validateEmail(true)
  validatePassword(true)

  const hasErrors = Object.values(errors.value).some((m) => m !== null)
  if (hasErrors) return

  formData.value.email = formData.value.email.trim() 
  loading.value = true

  try { 
    await login(formData.value.email, formData.value.password) 
    router.push('/') // Redirect to home page after successful login
  } catch { 
    formError.value = 'Incorrect email or password.' 
  } finally { 
    loading.value = false 
  }
}

const googleSignIn = async () => {
  formError.value = null
  loading.value = true

  try {
    await signInWithGoogle()
    router.push('/')
  } catch (error) {
    const cancelled = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']
    console.error('Google sign-in error:', error.code, error)
    if (!cancelled.includes(error.code)) {
      formError.value = 'Google sign-in failed. Please try again.'
    }
  } finally {
    loading.value = false
  }
}

</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-6 col-lg-5">

        <h1 class="h3 mb-4">Log in</h1>

        <form novalidate @submit.prevent="submitForm">

          <div class="mb-3">
            <label for="loginEmail" class="form-label">Email</label>
            <input
              id="loginEmail"
              v-model="formData.email"
              type="email"
              class="form-control"
              @blur="() => validateEmail(true)"
              @input="() => validateEmail(false)"
            >
            <div v-if="errors.email" class="text-danger small mt-1">{{ errors.email }}</div>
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

          <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
          <button type="submit" class="btn btn-plantwise w-100" :disabled="loading"> {{ loading ? 'Logging in...' : 'Log in' }} </button>
          <div class="d-flex align-items-center my-3">
            <hr class="flex-grow-1">
            <span class="px-2 text-muted small">or</span>
            <hr class="flex-grow-1">
          </div>

          <button
            type="button"
            class="btn btn-outline-secondary w-100"
            :disabled="loading"
            @click="googleSignIn"
          >
          <i class="bi bi-google me-2" aria-hidden="true"></i>Continue with Google
          </button>
          <p class="text-center small mt-3 mb-0">
            New here? <RouterLink to="/register">Create an account</RouterLink>
          </p>

        </form>

      </div>
    </div>
  </div>
</template>