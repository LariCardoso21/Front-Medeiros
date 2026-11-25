<script setup>
import { ref, onMounted } from 'vue'

const historicos = ref([])
const pesquisa = ref('')
const mensagem = ref('')

async function buscarHistorico() {
  mensagem.value = ''

  try {
    const resposta = await fetch('http://localhost:5042/api/Historico')

    if (!resposta.ok) {
      mensagem.value = 'Erro ao buscar histórico.'
      return
    }

    historicos.value = await resposta.json()

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

const historicosFiltrados = ref([])

function filtrarHistorico() {
  historicosFiltrados.value = historicos.value.filter(historico =>
    (historico.usuario || historico.nomeUsuario || '')
      .toLowerCase().includes(pesquisa.value.toLowerCase()) ||

    (historico.acao || '')
      .toLowerCase().includes(pesquisa.value.toLowerCase()) ||

    (historico.descricao || '')
      .toLowerCase().includes(pesquisa.value.toLowerCase()) ||

    (historico.nomeObra || '')
      .toLowerCase().includes(pesquisa.value.toLowerCase())
  )
}

onMounted(async () => {
  await buscarHistorico()
  filtrarHistorico()
})
</script>

<template>
  <div>

    <h1>Histórico</h1>
    <p>Consulte as atividades realizadas no sistema.</p>

    <section class="bloco">

      <input
        v-model="pesquisa"
        @input="filtrarHistorico"
        placeholder="Pesquisar por usuário, ação ou obra..."
      >

    </section>

    <p class="mensagem">{{ mensagem }}</p>

    <section class="bloco">

      <div
        v-for="historico in historicosFiltrados"
        :key="historico.id"
        class="registro"
      >

        <div>
          <strong>{{ historico.acao }}</strong>

          <p>{{ historico.descricao }}</p>

          <small>
            Usuário: {{ historico.nomeUsuario || historico.usuario }}
          </small>

          <small v-if="historico.nomeObra">
            · Obra: {{ historico.nomeObra }}
          </small>
        </div>

        <span>
          {{ historico.dataHora }}
        </span>

      </div>

      <p v-if="historicosFiltrados.length === 0">
        Nenhum registro encontrado.
      </p>

    </section>

  </div>
</template>

<style scoped>
.bloco {
  background: white;
  border: 1px solid #ddd;
  border-radius: 10px;
  padding: 22px;
  margin-top: 20px;
}

input {
  width: 100%;
  padding: 13px;
  border: 1px solid #ccc;
  border-radius: 7px;
}

.registro {
  padding: 20px 0;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.registro p {
  color: #666;
}

.registro small {
  color: #888;
}

.registro span {
  color: #777;
  font-size: 12px;
  white-space: nowrap;
}

.mensagem {
  color: red;
}

@media (max-width: 650px) {
  .registro {
    flex-direction: column;
  }
}
</style>