<script setup>
const base = 'https://australia-southeast1-fit5032-plantwise-ccbf3.cloudfunctions.net'
</script>

<template>
  <div class="container py-5" style="max-width: 760px">
    <h1 class="h3 mb-3">PlantWise API</h1>
    <p>Partners such as councils and community groups can use these public REST endpoints to show PlantWise events on their own websites. No key is needed. All responses are JSON.</p>

    <h2 class="h5 mt-4">1. Get all events</h2>
    <p><code>GET {{ base }}/apiEvents</code></p>
    <p>Optional: <code>?suburb=Sunshine</code> to only get events in one suburb.</p>
    <p>Try it: <a :href="`${base}/apiEvents?suburb=Sunshine`" target="_blank">{{ base }}/apiEvents?suburb=Sunshine</a></p>

    <h2 class="h5 mt-4">2. Get one event</h2>
    <p><code>GET {{ base }}/apiEvent?id=4lzGiMrDvsbSSZ8JOVTU</code></p>
    <p>Returns <code>404</code> with <code>{ "error": "Event not found" }</code> if the id doesn't exist.</p>

    <h2 class="h5 mt-4">Example response</h2>
<pre class="bg-body-tertiary p-3 rounded"><code>{
  "id": "abc123",
  "title": "Sunshine canopy day",
  "date": "2026-11-21",
  "suburb": "Sunshine",
  "address": "Hampshire Road, Sunshine VIC 3020",
  "spotsLeft": 40
}</code></pre>
  </div>
</template>