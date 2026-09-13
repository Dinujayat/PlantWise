import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './assets/main.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './firebase/init'
import { initAuth } from '@/stores/auth'

const app = createApp(App)

app.use(router)

initAuth() // Initialize Firebase authentication state listener

app.mount('#app')
