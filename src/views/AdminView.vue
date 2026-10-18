<script setup>
  import { ref, computed, onMounted } from 'vue'
  import DataTable from 'primevue/datatable'
  import Column from 'primevue/column'
  import { FilterMatchMode } from '@primevue/core/api'
  import { fetchEventReport } from '@/services/ratingService'
  import { jsPDF } from 'jspdf'
  import { autoTable } from 'jspdf-autotable'
  import Chart from 'primevue/chart'
  import { getAllUsers } from '@/services/userService'

  const rows = ref([])
  const users = ref([])
  const loading = ref(true)

  onMounted(async () => {
    rows.value = await fetchEventReport()
    users.value = await getAllUsers()
    loading.value = false
  })

  // how many users have a given role 
  function countRole(role) { 
    return users.value.filter((u) => u.role === role).length 
  }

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

// which number the chart shows
const chartMetric = ref('events')

// one bar per suburb, built from the same rows as the table
const chartData = computed(() => {
  const suburbs = [...new Set(rows.value.map((r) => r.suburb))].sort()

  const values = suburbs.map((suburb) => {
    const inSuburb = rows.value.filter((r) => r.suburb === suburb)

    if (chartMetric.value === 'events') {
      return inSuburb.length
    }

    // average rating for the suburb, weighted by number of ratings
    const ratings = inSuburb.reduce((sum, r) => sum + r.count, 0)
    const total = inSuburb.reduce((sum, r) => sum + r.average * r.count, 0)
    return ratings ? Number((total / ratings).toFixed(1)) : 0
  })

  return {
    labels: suburbs,
    datasets: [{
      label: chartMetric.value === 'events' ? 'Events' : 'Average rating',
      data: values,
      backgroundColor: '#1f7a4d',
      maxBarThickness: 50
    }]
  }
})

// clicking a bar filters the table to that suburb
const chartOptions = {
  maintainAspectRatio: false, // let us set our own height
  scales: {
    y: { beginAtZero: true, ticks: { precision: 0 } } // whole numbers on the side
  },
  onClick: (event, bars) => {
    if (!bars.length) return
    searchBy.value = 'suburb'
    searchTerm.value = chartData.value.labels[bars[0].index]
  }
}

</script>

<template>
  <div class="container py-5">

    <p v-if="loading" class="text-body-secondary">Loading report...</p>
    
    <div v-else>
      <h1 class="h3 mb-4">Overview</h1>
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <p class="h3 mb-0">{{ users.length }}</p>
              <p class="text-body-secondary mb-0">Total users</p>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <p class="h3 mb-0">{{ countRole('user') }}</p>
              <p class="text-body-secondary mb-0">Residents</p>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <p class="h3 mb-0">{{ countRole('organiser') }}</p>
              <p class="text-body-secondary mb-0">Organisers</p>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <p class="h3 mb-0">{{ countRole('admin') }}</p>
              <p class="text-body-secondary mb-0">Admins</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card mx-auto" style="max-width: 760px">
        <div class="card-body">
          <div class="d-flex align-items-center gap-2 mb-3">
            <label for="chart-metric" class="form-label mb-0">Show:</label>
            <select id="chart-metric" v-model="chartMetric" class="form-select w-auto">
              <option value="events">Events per suburb</option>
              <option value="rating">Average rating per suburb</option>
            </select>
          </div>

          <Chart
            type="bar"
            :data="chartData"
            :options="chartOptions"
            style="height: 260px"
            aria-label="Bar chart by suburb. Click a bar to filter the table below."
          />
          <p class="form-text mb-0">Click a bar to see that suburb's events in the table.</p>
        </div>
      </div>
      <hr class="my-5">
      <h1 class="h3 mb-4">Event ratings report</h1>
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