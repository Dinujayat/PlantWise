import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './assets/main.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './firebase/init'
import { initAuth } from '@/stores/auth'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'

const app = createApp(App)

app.use(router)

initAuth() // Initialize Firebase authentication state listener

app.use(PrimeVue, { 
    theme: { 
        preset: Aura,
        options: {darkModeSelector: '.dark-mode'}
    } 
})

app.mount('#app')
