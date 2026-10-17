<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  // e.g. [{ key: 'title', label: 'Event', searchable: true }, { key: 'date', label: 'Date', sortable: true }]
  columns: { type: Array, required: true },
  rows: { type: Array, required: true }
})

const pageSize = 10
const page = ref(1)
const search = ref('')
const sortKey = ref('')
const sortAsc = ref(true)

// columns the user can search in (shown in the dropdown if there's more than one)
const searchableColumns = computed(() => props.columns.filter((col) => col.searchable))
const searchBy = ref(searchableColumns.value[0]?.key)

const filtered = computed(() => {
  const term = search.value.toLowerCase()
  return props.rows.filter((row) => String(row[searchBy.value] ?? '').toLowerCase().includes(term))
})

// numbers sort as numbers, everything else as text
const sorted = computed(() => {
  if (!sortKey.value) return filtered.value
  return [...filtered.value].sort((a, b) => {
    const x = a[sortKey.value]
    const y = b[sortKey.value]
    const result = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))
    return sortAsc.value ? result : -result
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(sorted.value.length / pageSize)))
const pageRows = computed(() => sorted.value.slice((page.value - 1) * pageSize, page.value * pageSize))

// first click sorts ascending, second click descending
function sortBy(key) {
  if (sortKey.value === key) {
    sortAsc.value = !sortAsc.value
  } else {
    sortKey.value = key
    sortAsc.value = true
  }
}

function sortIcon(key) {
  if (sortKey.value !== key) return 'bi bi-arrow-down-up text-body-tertiary'
  return sortAsc.value ? 'bi bi-sort-up' : 'bi bi-sort-down'
}

// back to page 1 when searching
watch([search, searchBy], () => { page.value = 1 })

// if rows are removed and the page no longer exists, step back
watch(totalPages, (total) => {
  if (page.value > total) page.value = total
})
</script>

<template>
  <div class="card">
    <!-- Search -->
    <div class="card-header bg-body">
      <div class="input-group">
        <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
        <select
          v-if="searchableColumns.length > 1"
          v-model="searchBy"
          class="form-select flex-grow-0 w-auto"
          aria-label="Search in column"
        >
          <option v-for="col in searchableColumns" :key="col.key" :value="col.key">{{ col.label }}</option>
        </select>
        <input
          v-model="search"
          type="search"
          class="form-control"
          :placeholder="`Search by ${searchableColumns.find((c) => c.key === searchBy)?.label.toLowerCase()}`"
          aria-label="Search table"
        >
      </div>
    </div>

    <!-- Table -->
    <div class="table-responsive">
      <table class="table table-striped table-hover align-middle mb-0">
        <thead class="table-light">
          <tr>
            <th v-for="col in columns" :key="col.key" scope="col">
              <button
                v-if="col.sortable"
                type="button"
                class="btn btn-link p-0 text-reset fw-semibold text-decoration-none"
                @click="sortBy(col.key)"
              >
                {{ col.label }} <i :class="sortIcon(col.key)" aria-hidden="true"></i>
              </button>
              <span v-else>{{ col.label }}</span>
            </th>
            <th v-if="$slots.actions" scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in pageRows" :key="row.id">
            <td v-for="col in columns" :key="col.key">
              <slot :name="col.key" :row="row">{{ row[col.key] }}</slot>
            </td>
            <td v-if="$slots.actions" class="text-end">
              <slot name="actions" :row="row"></slot>
            </td>
          </tr>
          <tr v-if="!pageRows.length">
            <td :colspan="columns.length + 1" class="text-center text-body-secondary py-4">No results found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="card-footer bg-body d-flex justify-content-between align-items-center">
      <span class="small text-body-secondary">{{ sorted.length }} result(s)</span>
      <nav aria-label="Table pages">
        <ul class="pagination pagination-sm mb-0">
          <li class="page-item" :class="{ disabled: page === 1 }">
            <button type="button" class="page-link" @click="page--">Previous</button>
          </li>
          <li v-for="n in totalPages" :key="n" class="page-item" :class="{ active: n === page }">
            <button type="button" class="page-link" @click="page = n">{{ n }}</button>
          </li>
          <li class="page-item" :class="{ disabled: page === totalPages }">
            <button type="button" class="page-link" @click="page++">Next</button>
          </li>
        </ul>
      </nav>
    </div>
  </div>
</template>