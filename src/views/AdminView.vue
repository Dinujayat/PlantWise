<script setup>
  import { ref, computed, onMounted } from 'vue'
  import DataTable from 'primevue/datatable'
  import Column from 'primevue/column'
  import { FilterMatchMode } from '@primevue/core/api'
  import { fetchEventReport } from '@/services/ratingService'
  import { jsPDF } from 'jspdf'
  import { autoTable } from 'jspdf-autotable'

  const rows = ref([])
  const loading = ref(true)

  onMounted(async () => {
    rows.value = await fetchEventReport()
    loading.value = false
  })

  const totalRatings = computed(() =>
    rows.value.reduce((sum, r) => sum + r.count, 0)
  )

  const overallAverage = computed(() => {
    const weighted = rows.value.reduce((sum, r) => sum + r.average * r.count, 0)
    return totalRatings.value ? weighted / totalRatings.value : 0
  })

  // round averages to 1 decimal place for display and sorting
  const tableRows = computed(() =>
    rows.value.map((r) => ({ ...r, average: Number(r.average.toFixed(1)) }))
  )

  // search by individual column: pick a column, type a search term
  const searchColumns = [
    { field: 'title', label: 'Event' },
    { field: 'suburb', label: 'Suburb' },
    { field: 'date', label: 'Date' }
  ]
  const searchBy = ref('title')
  const searchTerm = ref('')

  // PrimeVue filters only the chosen column, keeping rows that contain the search term
  const filters = computed(() => ({
    [searchBy.value]: { value: searchTerm.value, matchMode: FilterMatchMode.CONTAINS }
  }))


  // using DataTable's built-in functions
  const dt = ref()

  function exportCSV() {
    dt.value.exportCSV()
  }

  function exportPDF() {
    const doc = new jsPDF()
    doc.text('PlantWise impact report', 14, 15)

    autoTable(doc, {
      startY: 20,
      head: [['Event', 'Suburb', 'Date', 'Average rating', 'Ratings']],
      body: tableRows.value.map((row) => [
        row.title,
        row.suburb,
        row.date,
        row.count ? row.average : '-',
        row.count
      ])
    })

    doc.save('impact-report.pdf')
  }

</script>

<template>
  <div class="container py-5">
    <h1 class="h3 mb-4">Event ratings report</h1>

    <p v-if="loading" class="text-body-secondary">Loading report...</p>

    <div v-else>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <p class="text-body-secondary mb-0">
          {{ totalRatings }} ratings across {{ rows.length }} events.
          Overall average {{ overallAverage.toFixed(2) }}.
        </p>

        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline-secondary" @click="exportCSV">Export CSV</button>
          <button type="button" class="btn btn-outline-secondary" @click="exportPDF">Export PDF</button>
        </div>
      </div>
      <div class="input-group mb-3">
        <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
        <select v-model="searchBy" class="form-select flex-grow-0 w-auto" aria-label="Search in column">
          <option v-for="col in searchColumns" :key="col.field" :value="col.field">{{ col.label }}</option>
        </select>
        <input v-model="searchTerm" type="search" class="form-control" placeholder="Search..." aria-label="Search table">
      </div>

      <DataTable
        ref="dt"
        exportFilename="impact-report"
        :value="tableRows"
        :filters="filters"
        paginator
        :rows="10"
        sortField="average"
        :sortOrder="-1"
        stripedRows
        :tableStyle="{ minWidth: '50rem' }"
      >
        <template #empty>No events found.</template>

        <Column field="title" header="Event" sortable />
        <Column field="suburb" header="Suburb" sortable />
        <Column field="date" header="Date" sortable />
        <Column field="average" header="Average rating" sortable>
          <template #body="{ data }">
            {{ data.count ? data.average : '—' }}
          </template>
        </Column>
        <Column field="count" header="Ratings" sortable />
      </DataTable>
    </div>
  </div>
</template>