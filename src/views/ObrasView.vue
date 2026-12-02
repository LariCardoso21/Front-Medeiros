<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const obras = ref([])
const clientes = ref([])
const mensagem = ref('')
const carregando = ref(false)
const pesquisa = ref('')
const mostrarFormulario = ref(false)

const novaObra = ref({
  nome: '',
  endereco: '',
  descricao: '',
  dataInicio: '',
  dataPrevisao: '',
  status: 'Planejada',
  clienteId: ''
})

const itens = ref([
  {
    nomeMovel: '',
    largura: '',
    altura: '',
    tipo: '',
    ambiente: '',
    material: ''
  }
])

// Buscar as obras
async function carregarObras() {
  try {
    const resposta = await fetch('http://localhost:5042/api/Obra')

    if (resposta.ok) {
      obras.value = await resposta.json()
    } else {
      mensagem.value = 'Erro ao carregar as obras.'
    }
  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com a API.'
  }
}

// Buscar os clientes
async function carregarClientes() {
  try {
    const resposta = await fetch('http://localhost:5042/api/Cliente')

    if (resposta.ok) {
      clientes.value = await resposta.json()
    }
  } catch (erro) {
    mensagem.value = 'Erro ao carregar os clientes.'
  }
}

// Adicionar móvel
function adicionarMovel() {
  itens.value.push({
    nomeMovel: '',
    largura: '',
    altura: '',
    tipo: '',
    ambiente: '',
    material: ''
  })
}

// Remover móvel
function removerMovel(index) {
  if (itens.value.length > 1) {
    itens.value.splice(index, 1)
  }
}

// Limpar formulário
function limparFormulario() {
  novaObra.value = {
    nome: '',
    endereco: '',
    descricao: '',
    dataInicio: '',
    dataPrevisao: '',
    status: 'Planejada',
    clienteId: ''
  }

  itens.value = [
    {
      nomeMovel: '',
      largura: '',
      altura: '',
      tipo: '',
      ambiente: '',
      material: ''
    }
  ]

  mensagem.value = ''
  mostrarFormulario.value = false
}

// Cadastrar obra
async function cadastrarObra() {
  mensagem.value = ''

  if (!novaObra.value.clienteId) {
    mensagem.value = 'Selecione um cliente.'
    return
  }

  if (itens.value.some(movel =>
    !movel.nomeMovel ||
    !movel.largura ||
    !movel.altura ||
    !movel.tipo ||
    !movel.ambiente ||
    !movel.material
  )) {
    mensagem.value = 'Preencha todos os campos dos móveis.'
    return
  }

  carregando.value = true

  try {
    const resposta = await fetch('http://localhost:5042/api/Obra', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nome: novaObra.value.nome,
        endereco: novaObra.value.endereco,
        descricao: novaObra.value.descricao,
        dataInicio: novaObra.value.dataInicio,
        dataPrevisao: novaObra.value.dataPrevisao || null,
        status: novaObra.value.status,
        clienteId: Number(novaObra.value.clienteId),
        itens: itens.value
      })
    })

    if (resposta.ok) {
      mensagem.value = 'Obra cadastrada com sucesso!'

      await carregarObras()
      limparFormulario()
    } else {
      const erro = await resposta.text()
      mensagem.value = erro || 'Erro ao cadastrar obra.'
    }
  } catch (erro) {
    console.log('erro',  erro)
    mensagem.value = 'Não foi possível conectar com a API.'
  } finally {
    carregando.value = false
  }
}

// Abrir detalhes da obra
function abrirObra(id) {
  router.push(`/obras/${id}`)
}

// Filtrar obras
const obrasFiltradas = () => {
  return obras.value.filter(obra =>
    obra.nome?.toLowerCase().includes(pesquisa.value.toLowerCase()) ||
    obra.nomeCliente?.toLowerCase().includes(pesquisa.value.toLowerCase()) ||
    obra.endereco?.toLowerCase().includes(pesquisa.value.toLowerCase())
  )
}

onMounted(() => {
  carregarObras()
  carregarClientes()
})
</script>

<template>
  <div class="pagina-obras">

    <div class="cabecalho">
      <div>
        <h1>Obras</h1>
        <p>Gerencie as obras e acompanhe os projetos.</p>
      </div>

      <button
        class="botao-nova"
        @click="mostrarFormulario = !mostrarFormulario"
      >
        + Nova obra
      </button>
    </div>

    <!-- Formulário de nova obra -->
    <div v-if="mostrarFormulario" class="formulario">

      <div class="titulo-formulario">
        <div>
          <h2>Nova Obra</h2>
          <p>Preencha os dados para cadastrar uma nova obra.</p>
        </div>
      </div>

      <form @submit.prevent="cadastrarObra">

        <h3 class="titulo-secao">Dados da obra</h3>

        <div class="campos">

          <div class="campo">
            <label>Nome da obra *</label>
            <input
              v-model="novaObra.nome"
              type="text"
              placeholder="Digite o nome da obra"
              required
            >
          </div>

          <div class="campo">
            <label>Cliente *</label>
            <select v-model="novaObra.clienteId" required>
              <option value="">Selecione um cliente</option>

              <option
                v-for="cliente in clientes"
                :key="cliente.id"
                :value="cliente.id"
              >
                {{ cliente.nome }}
              </option>
            </select>
          </div>

          <div class="campo campo-grande">
            <label>Endereço *</label>
            <input
              v-model="novaObra.endereco"
              type="text"
              placeholder="Digite o endereço da obra"
              required
            >
          </div>

          <div class="campo campo-grande">
            <label>Descrição</label>
            <textarea
              v-model="novaObra.descricao"
              placeholder="Descreva a obra..."
              rows="3"
            ></textarea>
          </div>

          <div class="campo">
            <label>Data de início *</label>
            <input
              v-model="novaObra.dataInicio"
              type="date"
              required
            >
          </div>

          <div class="campo">
            <label>Data de previsão</label>
            <input
              v-model="novaObra.dataPrevisao"
              type="date"
            >
          </div>

          <div class="campo">
            <label>Status</label>
            <select v-model="novaObra.status">
              <option value="Planejada">Planejada</option>
              <option value="Em andamento">Em andamento</option>
              <option value="Em inspeção">Em inspeção</option>
              <option value="Em correção">Em correção</option>
              <option value="Concluída">Concluída</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>

        </div>

        <!-- Móveis da obra -->
        <div class="secao-moveis">

          <div class="topo-moveis">
            <div>
              <h3>Móveis da obra</h3>
              <p>Adicione os móveis que fazem parte deste projeto.</p>
            </div>

            <button
              type="button"
              class="botao-adicionar"
              @click="adicionarMovel"
            >
              + Adicionar móvel
            </button>
          </div>

          <div
            v-for="(movel, index) in itens"
            :key="index"
            class="card-movel"
          >

            <div class="topo-card-movel">
              <h4>Móvel {{ index + 1 }}</h4>

              <button
                v-if="itens.length > 1"
                type="button"
                class="botao-remover"
                @click="removerMovel(index)"
              >
                Remover
              </button>
            </div>

            <div class="campos">

              <div class="campo campo-grande">
                <label>Nome do móvel *</label>
                <input
                  v-model="movel.nomeMovel"
                  type="text"
                  placeholder="Ex: Guarda-roupa"
                  required
                >
              </div>

              <div class="campo">
                <label>Largura (cm) *</label>
                <input
                  v-model="movel.largura"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 200"
                  required
                >
              </div>

              <div class="campo">
                <label>Altura (cm) *</label>
                <input
                  v-model="movel.altura"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 240"
                  required
                >
              </div>

              <div class="campo">
                <label>Tipo *</label>
                <input
                  v-model="movel.tipo"
                  type="text"
                  placeholder="Ex: Planejado"
                  required
                >
              </div>

              <div class="campo">
                <label>Ambiente *</label>
                <input
                  v-model="movel.ambiente"
                  type="text"
                  placeholder="Ex: Quarto"
                  required
                >
              </div>

              <div class="campo campo-grande">
                <label>Material *</label>
                <input
                  v-model="movel.material"
                  type="text"
                  placeholder="Ex: MDF"
                  required
                >
              </div>

            </div>
          </div>

        </div>

        <p v-if="mensagem" class="mensagem">
          {{ mensagem }}
        </p>

        <div class="botoes-formulario">
          <button
            type="button"
            class="botao-cancelar"
            @click="limparFormulario"
          >
            Cancelar
          </button>

          <button
            type="submit"
            class="botao-salvar"
            :disabled="carregando"
          >
            {{ carregando ? 'Cadastrando...' : 'Cadastrar obra' }}
          </button>
        </div>

      </form>
    </div>

    <!-- Listagem de obras -->
    <div class="lista-obras">

      <div class="topo-lista">
        <div>
          <h2>Obras cadastradas</h2>
          <p>Visualize as obras registradas no sistema.</p>
        </div>

        <input
          v-model="pesquisa"
          class="pesquisa"
          type="text"
          placeholder="Pesquisar obra..."
        >
      </div>

      <p v-if="obras.length === 0" class="vazio">
        Nenhuma obra cadastrada.
      </p>

      <div v-else class="tabela-container">

        <table>
          <thead>
            <tr>
              <th>Nome da obra</th>
              <th>Cliente</th>
              <th>Endereço</th>
              <th>Ação</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="obra in obrasFiltradas()"
              :key="obra.id"
            >
              <td>{{ obra.nome }}</td>
              <td>{{ obra.nomeCliente }}</td>
              <td>{{ obra.endereco }}</td>
              <td>
                <button
                  class="botao-visualizar"
                  @click="abrirObra(obra.id)"
                >
                  Visualizar
                </button>
              </td>
            </tr>

            <tr v-if="obrasFiltradas().length === 0">
              <td colspan="4" class="vazio">
                Nenhuma obra encontrada.
              </td>
            </tr>
          </tbody>
        </table>

      </div>
    </div>

  </div>
</template>

<style scoped>
.pagina-obras {
  padding: 30px;
  color: #222;
}

.cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.cabecalho h1 {
  font-size: 25px;
  margin-bottom: 6px;
}

.cabecalho p,
.titulo-formulario p,
.topo-lista p {
  color: #777;
  font-size: 13px;
}

.botao-nova,
.botao-salvar {
  background: #171717;
  color: white;
  border: none;
  border-radius: 7px;
  padding: 12px 18px;
  cursor: pointer;
}

.botao-nova:hover,
.botao-salvar:hover {
  background: #383838;
}

.formulario,
.lista-obras {
  background: white;
  border-radius: 10px;
  padding: 25px;
  margin-bottom: 25px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.titulo-formulario {
  margin-bottom: 25px;
}

.titulo-formulario h2,
.topo-lista h2 {
  font-size: 18px;
  margin-bottom: 6px;
}

.titulo-secao {
  font-size: 16px;
  margin-bottom: 20px;
}

.campos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.campo label {
  font-size: 13px;
  font-weight: 600;
}

.campo input,
.campo select,
.campo textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 11px;
  border: 1px solid #ddd;
  border-radius: 6px;
  outline: none;
  font-size: 13px;
  font-family: inherit;
  background: white;
}

.campo input:focus,
.campo select:focus,
.campo textarea:focus {
  border-color: #555;
}

.campo textarea {
  resize: vertical;
}

.campo-grande {
  grid-column: span 2;
}

.secao-moveis {
  margin-top: 30px;
  padding-top: 25px;
  border-top: 1px solid #eee;
}

.topo-moveis {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.topo-moveis h3 {
  font-size: 16px;
  margin-bottom: 6px;
}

.topo-moveis p {
  color: #777;
  font-size: 13px;
}

.botao-adicionar {
  background: white;
  color: #171717;
  border: 1px solid #ccc;
  border-radius: 7px;
  padding: 10px 14px;
  cursor: pointer;
}

.botao-adicionar:hover {
  background: #f5f5f5;
}

.card-movel {
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 15px;
  background: #fafafa;
}

.topo-card-movel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.topo-card-movel h4 {
  font-size: 14px;
}

.botao-remover {
  background: none;
  border: none;
  color: #b22;
  cursor: pointer;
  font-size: 12px;
}

.mensagem {
  margin-top: 18px;
  color: #a33;
  font-size: 13px;
}

.botoes-formulario {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 25px;
}

.botao-cancelar {
  background: white;
  border: 1px solid #ccc;
  border-radius: 7px;
  padding: 12px 18px;
  cursor: pointer;
}

.botao-salvar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.topo-lista {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.pesquisa {
  padding: 11px;
  border: 1px solid #ddd;
  border-radius: 7px;
  outline: none;
  font-size: 13px;
}

.tabela-container {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th {
  background: #f7f7f7;
  color: #555;
  font-size: 12px;
  padding: 14px;
}

td {
  padding: 15px 14px;
  border-bottom: 1px solid #eee;
  font-size: 13px;
}

.botao-visualizar {
  background: #171717;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 8px 12px;
  cursor: pointer;
}

.vazio {
  text-align: center;
  color: #888;
  padding: 25px;
}

@media (max-width: 700px) {
  .pagina-obras {
    padding: 15px;
  }

  .cabecalho,
  .topo-lista {
    align-items: stretch;
    flex-direction: column;
  }

  .campos {
    grid-template-columns: 1fr;
  }

  .campo-grande {
    grid-column: span 1;
  }

  .topo-moveis {
    align-items: flex-start;
    flex-direction: column;
  }

  .botoes-formulario {
    flex-direction: column-reverse;
  }

  .botoes-formulario button {
    width: 100%;
  }
}
</style>