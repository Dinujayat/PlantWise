<script setup>
import { RouterView } from 'vue-router'
import Header from './components/Header.vue';
import Footer from './components/Footer.vue';
</script>

<template>
  <div class="d-flex flex-column min-vh-100">
    <Header/>
    <main>
      <RouterView />
    </main>
    <Footer/>
  </div>
</template>
