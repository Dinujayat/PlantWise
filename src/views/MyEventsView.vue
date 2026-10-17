<script setup>
import { ref, computed, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { FilterMatchMode } from '@primevue/core/api'
import { user } from '@/stores/auth'
import { getMyEvents, cancelRegistration } from '@/services/registrationService'

const events = ref([])
const loading = ref(true)

// today's date as "YYYY-MM-DD", same format as event.date
const today = new Date().toLocaleDateString('en-CA')

// add a status to each event so it can be shown, sorted and searched
const rows = computed(() =>
  events.value.map((event) => ({
    ...event,
    status: event.date >= today ? 'Upcoming' : 'Past'
  }))
)

// search by individual column: pick a column, type a search term
const searchColumns = [
  { field: 'title', label: 'Event' },
  { field: 'date', label: 'Date' },
  { field: 'suburb', label: 'Suburb' },
  { field: 'status', label: 'Status' }
]
const searchBy = ref('title')
const searchTerm = ref('')

// PrimeVue filters only the chosen column, keeping rows that contain the search term
const filters = computed(() => ({
  [searchBy.value]: { value: searchTerm.value, matchMode: FilterMatchMode.CONTAINS }
}))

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
  if (!confirm('Cancel your registration for this event?')) {
    return
  }
  try {
    await cancelRegistration(eventId, user.value.uid)
    // removing it from events updates the table automatically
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

    <div v-else>
      <div class="input-group mb-3">
        <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
        <select v-model="searchBy" class="form-select flex-grow-0 w-auto" aria-label="Search in column">
          <option v-for="col in searchColumns" :key="col.field" :value="col.field">{{ col.label }}</option>
        </select>
        <input v-model="searchTerm" type="search" class="form-control" placeholder="Search..." aria-label="Search table">
      </div>

      <DataTable
        :value="rows"
        :filters="filters"
        paginator
        :rows="10"
        sortField="date"
        :sortOrder="1"
        stripedRows
        :tableStyle="{ minWidth: '50rem' }"
      >
        <template #empty>
          No events found. <RouterLink to="/">Find an event</RouterLink>
        </template>

        <Column field="title" header="Event">
          <template #body="{ data }">
            <RouterLink :to="`/events/${data.id}`">{{ data.title }}</RouterLink>
          </template>
        </Column>

        <Column field="date" header="Date" sortable />

        <Column field="suburb" header="Suburb" />

        <Column field="status" header="Status" sortable>
          <template #body="{ data }">
            <span class="badge" :class="data.status === 'Upcoming' ? 'text-bg-success' : 'text-bg-secondary'">
              {{ data.status }}
            </span>
          </template>
        </Column>

        <Column>
          <template #body="{ data }">
            <button
              v-if="data.status === 'Upcoming'"
              class="btn btn-sm btn-outline-danger"
              @click="handleCancel(data.id)"
            >
              Cancel
            </button>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>