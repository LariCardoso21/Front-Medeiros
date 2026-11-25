<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const obra = ref({})
const moveis = ref([])
const mensagem = ref('')
const carregando = ref(false)

const perguntas = [
  'CHAPAS',
  'COR',
  'CANTOS E BORDAS',
  'FITAS DE BORDA',
  'EMENDAS E JUNÇÕES',
  'OUTROS'
]

async function buscarObra() {
  mensagem.value = ''
  carregando.value = true

  try {
    const resposta = await fetch(`http://localhost:5042/api/Obra/${route.params.id}`)

    if (!resposta.ok) {
      mensagem.value = 'Erro ao buscar obra.'
      return
    }

    obra.value = await resposta.json()

    const respostaMoveis = await fetch('http://localhost:5042/api/ItemObra')

    if (!respostaMoveis.ok) {
      mensagem.value = 'Erro ao buscar móveis.'
      return
    }

    const todosMoveis = await respostaMoveis.json()

    moveis.value = todosMoveis
      .filter(movel => movel.obraId == route.params.id)
      .map(movel => ({
        ...movel,
        aberto: false,
        respostas: {},
        observacoes: '',
        fotos: []
      }))

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  } finally {
    carregando.value = false
  }
}

function selecionarFoto(movel, evento) {
  movel.fotos = Array.from(evento.target.files)
}

async function salvarInspecao(movel) {
  mensagem.value = ''

  try {
    const usuario = JSON.parse(localStorage.getItem('usuario'))

    const resposta = await fetch('http://localhost:5042/api/Inspecao', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        dataInspecao: new Date().toISOString(),
        descricao: movel.observacoes,
        obraId: Number(route.params.id),
        usuarioId: usuario.id
      })
    })

    if (!resposta.ok) {
      mensagem.value = 'Erro ao cadastrar inspeção.'
      return
    }

    const inspecao = await resposta.json()

    for (const pergunta of perguntas) {

      const respostaChecklist = await fetch('http://localhost:5042/api/Checklist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chave: pergunta,
          descricao: pergunta,
          resultado: movel.respostas[pergunta],
          descricaoProblema: '',
          urlImagem: '',
          inspecaoId: inspecao.id
        })
      })

      if (!respostaChecklist.ok) {
        mensagem.value = 'Erro ao salvar os itens do checklist.'
        return
      }
    }

    alert('Inspeção salva com sucesso!')

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

onMounted(() => {
  buscarObra()
})
</script>

<template>
  <div>

    <router-link to="/obras" class="voltar">
      ← Voltar para obras
    </router-link>

    <section class="cabecalho">
      <small>DETALHES DA OBRA</small>

      <h1>{{ obra.nome }}</h1>

      <p>Cliente: {{ obra.nomeCliente }}</p>
      <p>Endereço: {{ obra.endereco }}</p>

      <span>{{ moveis.length }} móveis cadastrados</span>
    </section>

    <h2>Móveis da obra</h2>

    <p>Selecione um móvel para realizar a inspeção.</p>

    <p v-if="carregando">Carregando...</p>
    <p class="mensagem">{{ mensagem }}</p>

    <section
      v-for="movel in moveis"
      :key="movel.id"
      class="movel"
    >

      <div
        class="movel-topo"
        @click="movel.aberto = !movel.aberto"
      >
        <div>
          <small>{{ movel.ambiente }} · {{ movel.tipo }}</small>
          <h3>{{ movel.nomeMovel }}</h3>
          <p>
            {{ movel.largura }} cm × {{ movel.altura }} cm
            · {{ movel.material }}
          </p>
        </div>

        <span>{{ movel.aberto ? '−' : '+' }}</span>
      </div>

      <div v-if="movel.aberto" class="conteudo">

        <h3>Checklist de inspeção</h3>

        <div
          v-for="pergunta in perguntas"
          :key="pergunta"
          class="pergunta"
        >

          <strong>{{ pergunta }}</strong>

          <div class="opcoes">

            <label>
              <input
                type="radio"
                :name="movel.id + pergunta"
                value="OK"
                v-model="movel.respostas[pergunta]"
              >
              OK
            </label>

            <label>
              <input
                type="radio"
                :name="movel.id + pergunta"
                value="NOK"
                v-model="movel.respostas[pergunta]"
              >
              NOK
            </label>

            <label>
              <input
                type="radio"
                :name="movel.id + pergunta"
                value="NOA"
                v-model="movel.respostas[pergunta]"
              >
              NOA
            </label>

          </div>
        </div>

        <label>Observações</label>

        <textarea
          v-model="movel.observacoes"
          placeholder="Digite as observações da inspeção..."
        ></textarea>

        <label>Fotos da inspeção</label>

        <input
          type="file"
          accept="image/*"
          multiple
          @change="selecionarFoto(movel, $event)"
        >

        <p>{{ movel.fotos.length }} foto(s) selecionada(s)</p>

        <button
          class="salvar"
          @click="salvarInspecao(movel)"
          :disabled="perguntas.some(p => !movel.respostas[p])"
        >
          Salvar inspeção
        </button>

      </div>

    </section>

  </div>
</template>

<style scoped>
.voltar {
  color: #333;
  text-decoration: none;
}

.cabecalho {
  background: white;
  padding: 25px;
  border: 1px solid #ddd;
  border-radius: 10px;
  margin: 25px 0;
}

.cabecalho small,
.movel-topo small {
  color: #888;
}

.cabecalho h1 {
  margin: 10px 0;
}

.cabecalho p {
  margin: 7px 0;
}

.cabecalho span {
  display: inline-block;
  margin-top: 12px;
  padding: 8px 12px;
  background: #eee4d9;
  border-radius: 20px;
  font-size: 12px;
}

.movel {
  background: white;
  border: 1px solid #ddd;
  border-radius: 10px;
  margin-top: 15px;
  overflow: hidden;
}

.movel-topo {
  padding: 22px;
  display: flex;
  justify-content: space-between;
  cursor: pointer;
}

.movel-topo h3 {
  margin: 8px 0;
}

.movel-topo p {
  color: #777;
  margin-bottom: 0;
}

.conteudo {
  padding: 22px;
  border-top: 1px solid #ddd;
}

.pergunta {
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 12px 0;
}

.opcoes {
  display: flex;
  gap: 25px;
  margin-top: 15px;
  flex-wrap: wrap;
}

.opcoes label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.conteudo > label {
  display: block;
  font-weight: bold;
  margin: 20px 0 10px;
}

textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 7px;
}

.salvar {
  display: block;
  margin-top: 20px;
  padding: 13px 20px;
  background: #171717;
  color: white;
  border: none;
  border-radius: 7px;
  cursor: pointer;
}

.salvar:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.mensagem {
  color: red;
}

@media (max-width: 600px) {
  .opcoes {
    flex-direction: column;
    gap: 12px;
  }
}
</style>