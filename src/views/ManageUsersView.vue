<script setup>
import { ref, computed, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { FilterMatchMode } from '@primevue/core/api'
import { user } from '@/stores/auth'
import { getAllUsers, setUserRole, sendBulkEmail } from '@/services/userService'

const users = ref([])
const loading = ref(true)
const message = ref('')
const roles = ['user', 'organiser', 'admin']

// for bulk email purposes.
const selectedUsers = ref([])
const showEmail = ref(false)
const subject = ref('')
const emailBody = ref('')

async function handleBulkEmail() {
  const emails = selectedUsers.value.map((u) => u.email)
  await sendBulkEmail({ emails, subject: subject.value, message: emailBody.value })
  message.value = `Email sent to ${emails.length} users.`
  showEmail.value = false
  selectedUsers.value = []
}

// search by individual column
const searchColumns = [
{ field: 'username', label: 'Username' },
{ field: 'email', label: 'Email' },
{ field: 'role', label: 'Role' }
]
const searchBy = ref('username')
const searchTerm = ref('')

const filters = computed(() => ({
[searchBy.value]: { value: searchTerm.value, matchMode: FilterMatchMode.CONTAINS }
}))

onMounted(async () => {
try {
    users.value = await getAllUsers()
} catch (error) {
    console.error(error)
    message.value = 'Could not load users.'
}
loading.value = false
})

async function changeRole(row, newRole) {
const oldRole = row.role
row.role = newRole // show the change straight away
message.value = ''
try {
    await setUserRole(row.id, newRole)
    message.value = `${row.username} is now ${newRole}.`
} catch (error) {
    console.error(error)
    row.role = oldRole // put it back if it failed
    message.value = error.message
}
}
</script>

<template>
  <div class="container py-5">
    <h1 class="h3 mb-4">Manage users</h1>

    <p v-if="loading" class="text-body-secondary">Loading users...</p>

    <div v-else>
      <div v-if="message" class="alert alert-info py-2" role="status">{{ message }}</div>

      <div class="text-end mb-2">
        <button v-if="selectedUsers.length" class="btn btn-plantwise" @click="showEmail = true">
          Send email ({{ selectedUsers.length }})
        </button>
      </div>

      <form v-if="showEmail" class="card card-body mb-3" @submit.prevent="handleBulkEmail">
        <label for="subject" class="form-label">Subject</label>
        <input id="subject" v-model="subject" class="form-control mb-2" required>
        <label for="email-body" class="form-label">Message</label>
        <textarea id="email-body" v-model="emailBody" class="form-control mb-2" rows="4" required></textarea>
        <button type="submit" class="btn btn-plantwise">Send</button>
      </form>

      <div class="input-group mb-3">
        <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
        <select v-model="searchBy" class="form-select flex-grow-0 w-auto" aria-label="Search in column">
          <option v-for="col in searchColumns" :key="col.field" :value="col.field">{{ col.label }}</option>
        </select>
        <input v-model="searchTerm" type="search" class="form-control" placeholder="Search..." aria-label="Search table">
      </div>

      <DataTable
        :value="users"
        :filters="filters"
        paginator
        :rows="10"
        sortField="username"
        :sortOrder="1"
        stripedRows
        :tableStyle="{ minWidth: '40rem' }"
        v-model:selection="selectedUsers"
        dataKey="id"
      >
        <template #empty>No users found.</template>

        <Column selectionMode="multiple" />
        <Column field="username" header="Username" sortable />
        <Column field="email" header="Email" sortable />
        <Column field="suburb" header="Suburb" sortable />
        <Column field="role" header="Role" sortable>
          <template #body="{ data }">
            <select
              class="form-select form-select-sm w-auto"
              :value="data.role"
              :disabled="data.id === user.uid"
              :aria-label="`Role for ${data.username}`"
              @change="changeRole(data, $event.target.value)"
            >
              <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
            </select>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>