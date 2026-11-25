<script setup>
import { useRoute } from 'vue-router'

const rota = useRoute()
</script>

<template>
  <div class="pagina">
    <h1>{{ rota.meta.titulo }}</h1>
    <p>Gerencie as informações de {{ rota.meta.titulo.toLowerCase() }}.</p>
  </div>
</template>

<style scoped>
.pagina h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.pagina p {
  color: #666;
}
</style>