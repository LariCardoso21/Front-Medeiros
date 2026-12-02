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

// Busca a obra e seus móveis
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
        fotos: {},
        previews: {},
        problemas: {}
      }))

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  } finally {
    carregando.value = false
  }
}

// Seleciona várias fotos para cada pergunta
function selecionarFoto(movel, pergunta, evento) {
  const arquivos = Array.from(evento.target.files)

  if (!arquivos.length) {
    return
  }

  if (!movel.fotos[pergunta]) {
    movel.fotos[pergunta] = []
  }

  if (!movel.previews[pergunta]) {
    movel.previews[pergunta] = []
  }

  arquivos.forEach(arquivo => {
    movel.fotos[pergunta].push(arquivo)

    movel.previews[pergunta].push(
      URL.createObjectURL(arquivo)
    )
  })

  evento.target.value = ''
}

// Altera a resposta do checklist
function alterarResposta(movel, pergunta, resultado) {
  movel.respostas[pergunta] = resultado

  // Se não for mais NOK, limpa as fotos e a descrição
  if (resultado !== 'NOK') {

    delete movel.fotos[pergunta]

    if (movel.previews[pergunta]) {
      movel.previews[pergunta].forEach(foto => {
        URL.revokeObjectURL(foto)
      })

      delete movel.previews[pergunta]
    }

    delete movel.problemas[pergunta]
  }
}

// Salva a inspeção
async function salvarInspecao(movel) {
  mensagem.value = ''

  try {
    const usuario = JSON.parse(localStorage.getItem('usuario'))

    if (!usuario || !usuario.id) {
      mensagem.value = 'Usuário não encontrado. Faça login novamente.'
      return
    }

    // Cadastra a inspeção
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

    // Salva cada pergunta do checklist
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
          descricaoProblema: movel.problemas[pergunta] || '',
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

    <!-- Informações da obra -->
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

    <!-- Lista de móveis -->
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

      <!-- Conteúdo da inspeção -->
      <div v-if="movel.aberto" class="conteudo">

        <h3>Checklist de inspeção</h3>

        <!-- Perguntas -->
        <div
          v-for="(pergunta, index) in perguntas"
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
                :checked="movel.respostas[pergunta] === 'OK'"
                @change="alterarResposta(movel, pergunta, 'OK')"
              >
              OK
            </label>

            <label>
              <input
                type="radio"
                :name="movel.id + pergunta"
                value="NOK"
                :checked="movel.respostas[pergunta] === 'NOK'"
                @change="alterarResposta(movel, pergunta, 'NOK')"
              >
              NOK
            </label>

            <label>
              <input
                type="radio"
                :name="movel.id + pergunta"
                value="NOA"
                :checked="movel.respostas[pergunta] === 'NOA'"
                @change="alterarResposta(movel, pergunta, 'NOA')"
              >
              Não se aplica
            </label>

          </div>

          <!-- Aparece quando selecionar NOK -->
          <div
            v-if="movel.respostas[pergunta] === 'NOK'"
            class="problema"
          >

            <label class="titulo-campo">
              Descreva o problema encontrado
            </label>

            <textarea
              v-model="movel.problemas[pergunta]"
              placeholder="Descreva o problema encontrado..."
            ></textarea>

            <label class="titulo-campo">
              Fotos do problema
            </label>

            <!-- Área para adicionar fotos -->
            <label
              class="area-fotos"
              :for="'foto-' + movel.id + '-' + index"
            >

              <span class="icone-foto">＋</span>

              <strong>Adicionar fotos</strong>

              <small>JPG ou PNG, até 10 MB por arquivo</small>

            </label>

            <input
              :id="'foto-' + movel.id + '-' + index"
              type="file"
              accept="image/jpeg,image/png"
              multiple
              class="input-foto"
              @change="selecionarFoto(movel, pergunta, $event)"
            >

            <!-- Prévia das fotos -->
            <div
              v-if="movel.previews[pergunta]?.length"
              class="lista-fotos"
            >

              <div
                v-for="(foto, fotoIndex) in movel.previews[pergunta]"
                :key="fotoIndex"
                class="foto-item"
              >

                <img
                  :src="foto"
                  class="foto-preview"
                >

              </div>

            </div>

            <p
              v-if="movel.fotos[pergunta]?.length"
              class="quantidade-fotos"
            >
              {{ movel.fotos[pergunta].length }} foto(s) selecionada(s)
            </p>

          </div>

        </div>

        <!-- Observações gerais -->
        <label class="titulo-observacoes">
          Observações gerais
        </label>

        <textarea
          v-model="movel.observacoes"
          placeholder="Registre ajustes, avarias ou informações relevantes..."
        ></textarea>

        <!-- Botão salvar -->
        <button
          class="salvar"
          @click="salvarInspecao(movel)"
          :disabled="perguntas.some(p => !movel.respostas[p])"
        >
          Salvar inspeção deste móvel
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

.problema {
  margin-top: 20px;
  padding: 18px;
  background: #fafafa;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
}

.titulo-campo {
  display: block;
  font-weight: bold;
  margin: 15px 0 10px;
}

.problema textarea {
  width: 100%;
  min-height: 85px;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 7px;
  box-sizing: border-box;
  resize: vertical;
}

.area-fotos {
  width: 100%;
  min-height: 100px;
  margin-top: 10px;
  border: 1px dashed #999;
  border-radius: 8px;
  background: #f7f7f7;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
  box-sizing: border-box;
  transition: background 0.2s;
}

.area-fotos:hover {
  background: #eeeeee;
}

.icone-foto {
  font-size: 25px;
  color: #555;
}

.area-fotos strong {
  font-size: 14px;
  color: #222;
}

.area-fotos small {
  font-size: 11px;
  color: #888;
}

.input-foto {
  display: none;
}

.lista-fotos {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 15px;
}

.foto-item {
  width: 120px;
  height: 100px;
  overflow: hidden;
  border-radius: 7px;
  border: 1px solid #ddd;
}

.foto-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.quantidade-fotos {
  color: #666;
  font-size: 12px;
  margin-top: 10px;
}

.titulo-observacoes {
  display: block;
  font-weight: bold;
  margin: 20px 0 10px;
}

.conteudo > textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 7px;
  box-sizing: border-box;
  resize: vertical;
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

  .conteudo {
    padding: 15px;
  }

  .area-fotos {
    min-height: 110px;
  }
}
</style>