<template>
  <section class="banner-section text-center text-white py-5">
    <div class="banner-overlay"></div>
    <div class="container position-relative py-5">
      <h1 class="display-5 fw-bold mb-3">Plant a tree where it's needed most</h1>
      <p class="lead mb-4">Join community planting days across Melbourne</p>

      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
          <div class="input-group input-group-lg">
            <input type="text" class="form-control" placeholder="Enter your suburb" aria-label="Enter your suburb">
            <button class="btn btn-plantwise" type="button">Find events</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.banner-section {
  position: relative;
  background-image: url('@/assets/banner-landscape.svg');
  background-size: cover;
  background-position: center;
}

.banner-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 110, 59, 0.328);
}
</style>