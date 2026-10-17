<script setup>
import { ref, computed, onMounted } from 'vue'
import { user } from '@/stores/auth'
import { getMyEvents, cancelRegistration } from '@/services/registrationService'
import DataTable from '@/components/DataTable.vue'

const events = ref([])
const loading = ref(true)

// today's date as "YYYY-MM-DD", same format as event.date
const today = new Date().toLocaleDateString('en-CA')

const columns = [
  { key: 'title', label: 'Event', searchable: true },
  { key: 'date', label: 'Date', sortable: true, searchable: true },
  { key: 'suburb', label: 'Suburb', searchable: true },
  { key: 'status', label: 'Status', sortable: true, searchable: true }
]
// add a status to each event so it can be shown, sorted and searched
const rows = computed(() =>
  events.value.map((event) => ({
    ...event,
    status: event.date >= today ? 'Upcoming' : 'Past'
  }))
)

onMounted(async () => {
  try {
    events.value = await getMyEvents(user.value.uid)
  } catch (error) {
    console.error(error)
    alert('Could not load your events. Please try again later.')
  }
  loading.value = false
})

async function handleCancel(eventId) {
  if (!confirm('Cancel your registration for this event?')) return
  try {
    await cancelRegistration(eventId, user.value.uid)
    // remove it from the table
    events.value = events.value.filter((e) => e.id !== eventId)
  } catch (error) {
    console.error(error)
    alert('Could not cancel. Please try again.')
  }
}
</script>

<template>
  <div class="container py-5">
    <h1 class="h3 mb-4">My events</h1>

    <p v-if="loading" class="text-body-secondary">Loading...</p>

    <p v-else-if="!events.length" class="text-body-secondary">
      You haven't registered for any events yet. <RouterLink to="/">Find an event</RouterLink>
    </p>

    <DataTable v-else :columns="columns" :rows="rows">
      <template #title="{ row }">
        <RouterLink :to="`/events/${row.id}`">{{ row.title }}</RouterLink>
      </template>

      <template #status="{ row }">
        <span class="badge" :class="row.status === 'Upcoming' ? 'text-bg-success' : 'text-bg-secondary'">
          {{ row.status }}
        </span>
      </template>

      <template #actions="{ row }">
        <button v-if="row.status === 'Upcoming'" class="btn btn-sm btn-outline-danger" @click="handleCancel(row.id)">
          Cancel
        </button>
      </template>
    </DataTable>
  </div>
</template>