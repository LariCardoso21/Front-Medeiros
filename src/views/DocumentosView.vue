<script setup>
import { ref, onMounted } from 'vue'

const documentos = ref([])

const tipo = ref('')
const arquivo = ref('')
const obraId = ref('')
const mensagem = ref('')

async function buscarDocumentos() {
  mensagem.value = ''

  try {
    const resposta = await fetch(
      'https://medeiros-api-b7hecgb2f2dbbzg3.chilecentral-01.azurewebsites.net/api/Documento',
    )

    if (!resposta.ok) {
      mensagem.value = 'Erro ao buscar documentos.'
      return
    }

    documentos.value = await resposta.json()
  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

async function cadastrarDocumento() {
  mensagem.value = ''

  try {
    const resposta = await fetch(
      'https://medeiros-api-b7hecgb2f2dbbzg3.chilecentral-01.azurewebsites.net/api/Documento',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tipo: tipo.value,
          arquivo: arquivo.value,
          data: new Date().toISOString(),
          obraId: Number(obraId.value),
        }),
      },
    )

    if (!resposta.ok) {
      mensagem.value = 'Erro ao cadastrar documento.'
      return
    }

    alert('Documento cadastrado com sucesso!')

    tipo.value = ''
    arquivo.value = ''
    obraId.value = ''

    buscarDocumentos()
  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

async function excluirDocumento(id) {
  if (!confirm('Deseja realmente excluir este documento?')) {
    return
  }

  try {
    const resposta = await fetch(
      `https://medeiros-api-b7hecgb2f2dbbzg3.chilecentral-01.azurewebsites.net/api/Documento/${id}`,
      {
        method: 'DELETE',
      },
    )

    if (!resposta.ok) {
      mensagem.value = 'Erro ao excluir documento.'
      return
    }

    buscarDocumentos()
  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

onMounted(() => {
  buscarDocumentos()
})
</script>

<template>
  <div>
    <h1>Documentos</h1>
    <p>Gerencie os documentos vinculados às obras.</p>

    <section class="bloco">
      <h2>Novo documento</h2>

      <form @submit.prevent="cadastrarDocumento">
        <label>Tipo do documento</label>
        <input v-model="tipo" required placeholder="Ex.: Contrato, Projeto, Orçamento" />

        <label>Nome ou caminho do arquivo</label>
        <input v-model="arquivo" required placeholder="Ex.: contrato_jardim.pdf" />

        <label>ID da obra</label>
        <input v-model="obraId" type="number" required placeholder="Digite o ID da obra" />

        <button type="submit">Cadastrar documento</button>
      </form>
    </section>

    <p class="mensagem">{{ mensagem }}</p>

    <section class="bloco">
      <h2>Documentos cadastrados</h2>

      <div v-for="documento in documentos" :key="documento.id" class="documento">
        <div>
          <strong>{{ documento.tipo }}</strong>
          <p>{{ documento.arquivo }}</p>
          <small>{{ documento.data }}</small>
        </div>

        <button class="excluir" @click="excluirDocumento(documento.id)">Excluir</button>
      </div>

      <p v-if="documentos.length === 0">Nenhum documento cadastrado.</p>
    </section>
  </div>
</template>

<style scoped>
.bloco {
  background: white;
  padding: 25px;
  border: 1px solid #ddd;
  border-radius: 10px;
  margin-top: 25px;
}

form {
  display: flex;
  flex-direction: column;
  max-width: 600px;
}

label {
  margin: 15px 0 7px;
  font-weight: bold;
}

input {
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 7px;
}

form button {
  margin-top: 20px;
  padding: 13px;
  background: #171717;
  color: white;
  border: none;
  border-radius: 7px;
  cursor: pointer;
}

.documento {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 0;
  border-bottom: 1px solid #eee;
  gap: 12px;
}

.documento p {
  color: #666;
}

.documento small {
  color: #888;
}

.excluir {
  padding: 9px 14px;
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  cursor: pointer;
}

.mensagem {
  color: red;
}
</style>
