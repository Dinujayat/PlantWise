<script setup>
import { ref } from 'vue'
import { register } from '@/services/authService'

const formData = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  suburb: ''
})

const errors = ref({
  username: null,
  email: null,
  password: null,
  confirmPassword: null,
  suburb: null
})

const submitted = ref(false)
const formError = ref(null)
const loading = ref(false)

const validateUserName = (blur) => {
    const username = formData.value.username.trim()
    if (username.length < 3) {
        if(blur) errors.value.username = 'Username must be atleast 3 characters long'
    }
    else if(!/^[A-Za-z0-9_]+$/.test(username))
    {
        if(blur) errors.value.username = 'Please user letters, numbers and underscored only'
    }
    else {
        errors.value.username = null
    }
}

const validateEmail = (blur) => {
    const email = formData.value.email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){
        if (blur) errors.value.email = 'Enter a valid email address.'
    } 
    else {
        errors.value.email = null
    }
}

const validatePassword = (blur) => {
    const password = formData.value.password
    if (password.length < 8)
    {
        if (blur) errors.value.password = 'The password must be atleast 8 characters long'
    }
    else if (!/[A-Z]/.test(password))
    {
        if (blur) errors.value.password = 'Has to include atleast 1 uppercase leter'
    }
    else if (!/\d/.test(password))
    {
        if (blur) errors.value.password = 'Has to include atleast 1 number'
    }
    else {
        errors.value.password = null
    }
    validateConfirmPassword(blur)
}

const validateConfirmPassword = (blur) => {
    if (formData.value.confirmPassword !== formData.value.password){
        if (blur) errors.value.confirmPassword = 'Password does not match.'
    }
    else {
        errors.value.confirmPassword = null
    }
}

const validateSuburb = (blur) => {
    if (formData.value.suburb === '') {
        if (blur) errors.value.suburb = 'Select your suburb.'
    } else {
        errors.value.suburb = null
    }
}

const submitForm = async () => {
    formError.value = null
    validateUserName(true)
    validateEmail(true)
    validatePassword(true)
    validateConfirmPassword(true)
    validateSuburb(true)

    const hasError = Object.values(errors.value).some((m) => m !== null)

    if (hasError) return

    formData.value.email = formData.value.email.trim()
    formData.value.username = formData.value.username.trim()

    loading.value = true

    try {
        await register(formData.value)
        submitted.value = true
    } catch (error) {
        if (error.code === 'auth/email-already-in-use') { 
          errors.value.email = 'That email is already registered.' 
        } 
        else { 
          formError.value = 'Could not create your account. Please try again.' 
        }
    } finally {
        loading.value = false
    }
}

</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6">

        <h1 class="h3 mb-4">Create your account</h1>

        <div v-if="submitted" class="alert alert-success" role="alert">
          Welcome, {{ formData.username }}. Your account has been created.
        </div>

        <form v-else novalidate @submit.prevent="submitForm">

          <div class="mb-3">
            <label for="username" class="form-label">Username</label>
            <input
              id="username"
              v-model="formData.username"
              type="text"
              class="form-control"
              @blur="() => validateUserName(true)"
              @input="() => validateUserName(false)"
            >
            <div v-if="errors.username" class="text-danger small mt-1">{{ errors.username }}</div>
          </div>

          <div class="mb-3">
            <label for="email" class="form-label">Email</label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              class="form-control"
              @blur="() => validateEmail(true)"
              @input="() => validateEmail(false)"
            >
            <div v-if="errors.email" class="text-danger small mt-1">{{ errors.email }}</div>
          </div>

          <div class="mb-3">
            <label for="password" class="form-label">Password</label>
            <input
              id="password"
              v-model="formData.password"
              type="password"
              class="form-control"
              @blur="() => validatePassword(true)"
              @input="() => validatePassword(false)"
            >
            <div v-if="errors.password" class="text-danger small mt-1">{{ errors.password }}</div>
          </div>

          <div class="mb-3">
            <label for="confirmPassword" class="form-label">Confirm password</label>
            <input
              id="confirmPassword"
              v-model="formData.confirmPassword"
              type="password"
              class="form-control"
              @blur="() => validateConfirmPassword(true)"
              @input="() => validateConfirmPassword(false)"
            >
            <div v-if="errors.confirmPassword" class="text-danger small mt-1">{{ errors.confirmPassword }}</div>
          </div>

          <div class="mb-4">
            <label for="suburb" class="form-label">Home suburb</label>
            <select
              id="suburb"
              v-model="formData.suburb"
              class="form-select"
              @change="() => validateSuburb(true)"
            >
              <option value="">Choose a suburb</option>
              <option value="Sunshine">Sunshine</option>
              <option value="Footscray">Footscray</option>
              <option value="Werribee">Werribee</option>
              <option value="Coburg">Coburg</option>
              <option value="Preston">Preston</option>
            </select>
            <div v-if="errors.suburb" class="text-danger small mt-1">{{ errors.suburb }}</div>
          </div>
          
          <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
          <button type="submit" class="btn btn-plantwise w-100" :disabled="loading">
            {{ loading ? 'Creating account...' : 'Create account' }}
          </button>

          <p class="text-center small mt-3 mb-0">
            Already have an account? <RouterLink to="/login">Log in</RouterLink>
          </p>

        </form>

      </div>
    </div>
  </div>
</template>