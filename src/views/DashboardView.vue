<script setup>
import { ref, onMounted } from 'vue'

const obras = ref([])
const totalObras = ref(0)
const mensagem = ref('')

async function buscarObras() {
  mensagem.value = ''

  try {
    const resposta = await fetch(
      'https://medeiros-api-b7hecgb2f2dbbzg3.chilecentral-01.azurewebsites.net/api/Obra',
    )

    if (!resposta.ok) {
      mensagem.value = 'Erro ao carregar as obras.'
      return
    }

    obras.value = await resposta.json()

    totalObras.value = obras.value.length
  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

onMounted(() => {
  buscarObras()
})
</script>

<template>
  <div>
    <h1>Dashboard</h1>
    <p>Bem-vindo ao sistema de gestão de obras.</p>

    <p class="mensagem">{{ mensagem }}</p>

    <div class="card">
      <small>TOTAL DE OBRAS</small>
      <h2>{{ totalObras }}</h2>
    </div>

    <section class="recentes">
      <h2>Obras recentes</h2>

      <div v-if="obras.length === 0">Nenhuma obra cadastrada.</div>

      <div v-for="obra in obras.slice(-5).reverse()" :key="obra.id" class="obra">
        <div>
          <strong>{{ obra.nome }}</strong>
          <p>{{ obra.nomeCliente }}</p>
        </div>

        <span>{{ obra.status }}</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
h1 {
  margin-bottom: 8px;
}

.card {
  background: white;
  padding: 25px;
  margin-top: 30px;
  width: 250px;
  border: 1px solid #ddd;
  border-radius: 10px;
}

.card small {
  color: #777;
}

.card h2 {
  font-size: 35px;
  margin-bottom: 0;
}

.recentes {
  margin-top: 35px;
}

.obra {
  background: white;
  padding: 18px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.obra p {
  color: #777;
  margin-bottom: 0;
}

.mensagem {
  color: red;
}
</style>
