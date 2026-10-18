<script setup>
import { isLoggedIn, username, role } from '@/stores/auth'
import { logout } from '@/services/authService'
import { useRouter } from 'vue-router'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const router = useRouter()

const route = useRoute()
const menuOpen = ref(false)

// close the mobile menu whenever going to a new page
watch(() => route.fullPath, () => {
  menuOpen.value = false
})

const handleLogout = async () => {
  await logout()
  router.push('/')
}

</script>

<template>
    <nav class="navbar navbar-expand-lg bg-body-tertiary sticky-top">
        <div class="container">
            <RouterLink class="navbar-brand" to="/">
                <img src="@/assets/plantwise-logo.svg" alt="PlantWise" height="48">
            </RouterLink>
            <button class="navbar-toggler" type="button" aria-controls="navbarTogglerDemo02" :aria-expanded="menuOpen" aria-label="Toggle navigation" @click="menuOpen = !menuOpen">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" :class="{ show: menuOpen }" id="navbarTogglerDemo02">
                <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center">
                    <li class="nav-item">
                        <RouterLink class="nav-link" to="/" exact-active-class="active">Home</RouterLink>
                    </li>
                    <li class="nav-item">
                        <RouterLink class="nav-link" to="/#impact">Impact</RouterLink>
                    </li>
                    <li v-if="!isLoggedIn" class="nav-item mt-2 mt-lg-0 ms-lg-2"> 
                        <RouterLink class="btn btn-outline-plantwise" to="/login">Login</RouterLink> 
                    </li>
                    <li v-else class="nav-item dropdown mt-2 mt-lg-0 ms-lg-2">
                        <a
                            class="nav-link dropdown-toggle"
                            href="#"
                            role="button"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            {{ username }}
                        </a>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li v-if="role === 'admin'">
                            <RouterLink class="dropdown-item" to="/admin">Dashboard</RouterLink>
                        </li>
                        <li v-if="role === 'admin'">
                            <RouterLink class="dropdown-item" to="/admin/users">Manage users</RouterLink>
                        </li>
                        <li v-if="role === 'organiser' || role === 'admin'">
                            <RouterLink class="dropdown-item" to="/create-event">Create event</RouterLink>
                        </li>
                        <li v-if="role === 'user'">
                            <RouterLink class="dropdown-item" to="/my-events">My Events </RouterLink>
                        </li>
                        <li><hr class="dropdown-divider"></li>
                        <li><button class="dropdown-item" @click="handleLogout">Log out</button></li>
                    </ul>
                    </li>

                </ul>
            </div>
        </div>
    </nav>
</template>