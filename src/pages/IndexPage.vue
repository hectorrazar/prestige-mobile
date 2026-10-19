<template>
  <q-page class="">
    <div class="column items-center">
      <img
        alt="Quasar logo"
        src="~@/assets/quasar-logo-vertical.svg"
        style="width: 200px; height: 200px"
      />

      <q-btn
        icon="home-floor-2"
        class="q-mt-md"
        color="accent"
        to="/second"
        label="Go to Second Page"
        no-caps
      />
    </div>
    <div class="row justify-around">
      <div class="col-12-xs col-md-4 bg-blue-3">nombre:juan antonio</div>
      <div class="col-12-xs col-md-4 bg-blue-3">apellidos:perez garcia</div>
      <div class="col-12-xs col-md-4 bg-blue-3">direccion</div>
    </div>
  </q-page>
</template>

<script setup>
//
</script>
