<script setup>
import { username } from '@/stores/auth'
</script>

<template>
  <div class="container py-5">
    <h1 class="h3 mb-3">Admin dashboard</h1>
    <p class="text-body-secondary">Signed in as {{ username }}.</p>
  </div>
</template>