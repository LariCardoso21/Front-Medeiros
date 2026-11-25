<script setup>
import { ref, onMounted, computed } from 'vue'

const clientes = ref([])
const mensagem = ref('')
const carregando = ref(false)
const mostrarFormulario = ref(false)
const pesquisa = ref('')
const editando = ref(false)
const clienteId = ref(null)

const novoCliente = ref({
  nome: '',
  endereco: '',
  telefone: '',
  email: ''
})

// Filtrar clientes
const clientesFiltrados = computed(() => {
  return clientes.value.filter(cliente =>
    cliente.nome?.toLowerCase().includes(pesquisa.value.toLowerCase()) ||
    cliente.email?.toLowerCase().includes(pesquisa.value.toLowerCase()) ||
    cliente.telefone?.includes(pesquisa.value)
  )
})

// Buscar clientes
async function buscarClientes() {
  carregando.value = true
  mensagem.value = ''

  try {
    const resposta = await fetch('http://localhost:5042/api/Cliente')

    if (!resposta.ok) {
      mensagem.value = 'Erro ao buscar clientes.'
      return
    }

    clientes.value = await resposta.json()

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  } finally {
    carregando.value = false
  }
}

// Limpar formulário
function limparFormulario() {
  novoCliente.value = {
    nome: '',
    endereco: '',
    telefone: '',
    email: ''
  }

  clienteId.value = null
  editando.value = false
}

// Abrir cadastro
function abrirFormulario() {
  limparFormulario()
  mensagem.value = ''
  mostrarFormulario.value = true
}

// Abrir edição
function editarCliente(cliente) {
  novoCliente.value = {
    nome: cliente.nome,
    endereco: cliente.endereco,
    telefone: cliente.telefone,
    email: cliente.email
  }

  clienteId.value = cliente.id
  editando.value = true
  mostrarFormulario.value = true
  mensagem.value = ''
}

// Fechar formulário
function fecharFormulario() {
  mostrarFormulario.value = false
  limparFormulario()
  mensagem.value = ''
}

// Cadastrar ou atualizar cliente
async function salvarCliente() {
  mensagem.value = ''

  try {
    let resposta

    if (editando.value) {
      resposta = await fetch(
        `http://localhost:5042/api/Cliente?id=${clienteId.value}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(novoCliente.value)
        }
      )
    } else {
      resposta = await fetch('http://localhost:5042/api/Cliente', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(novoCliente.value)
      })
    }

    if (!resposta.ok) {
      mensagem.value = await resposta.text()
      return
    }

    alert(editando.value
      ? 'Cliente atualizado com sucesso!'
      : 'Cliente cadastrado com sucesso!')

    fecharFormulario()
    await buscarClientes()

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

// Excluir cliente
async function excluirCliente(id) {
  const confirmar = confirm('Deseja realmente excluir este cliente?')

  if (!confirmar) {
    return
  }

  try {
    const resposta = await fetch(
      `http://localhost:5042/api/Cliente?id=${id}`,
      {
        method: 'DELETE'
      }
    )

    if (!resposta.ok) {
      alert(await resposta.text())
      return
    }

    alert('Cliente excluído com sucesso!')
    await buscarClientes()

  } catch (erro) {
    alert('Não foi possível conectar com o servidor.')
  }
}

onMounted(() => {
  buscarClientes()
})
</script>

<template>
  <div class="pagina-clientes">

    <div class="topo-pagina">
      <div>
        <h1>Clientes</h1>
        <p>Cadastre e gerencie os clientes das obras.</p>
      </div>

      <button class="botao-novo" @click="abrirFormulario">
        + Novo cliente
      </button>
    </div>

    <!-- Formulário -->
    <div v-if="mostrarFormulario" class="formulario">

      <div class="topo-formulario">
        <div>
          <h2>{{ editando ? 'Editar cliente' : 'Novo cliente' }}</h2>
          <p>Preencha os dados do cliente.</p>
        </div>

        <button class="fechar" @click="fecharFormulario">
          ✕
        </button>
      </div>

      <form @submit.prevent="salvarCliente">

        <div class="campos">

          <div class="campo">
            <label>Nome completo *</label>
            <input
              v-model="novoCliente.nome"
              type="text"
              placeholder="Nome do cliente"
              required
            >
          </div>

          <div class="campo">
            <label>Telefone</label>
            <input
              v-model="novoCliente.telefone"
              type="text"
              placeholder="(00) 00000-0000"
            >
          </div>

          <div class="campo">
            <label>E-mail</label>
            <input
              v-model="novoCliente.email"
              type="email"
              placeholder="email@exemplo.com"
            >
          </div>

          <div class="campo campo-grande">
            <label>Endereço</label>
            <input
              v-model="novoCliente.endereco"
              type="text"
              placeholder="Endereço completo"
            >
          </div>

        </div>

        <p v-if="mensagem" class="mensagem">
          {{ mensagem }}
        </p>

        <div class="acoes">
          <button
            type="button"
            class="botao-cancelar"
            @click="fecharFormulario"
          >
            Cancelar
          </button>

          <button type="submit" class="botao-salvar">
            {{ editando ? 'Salvar alterações' : 'Cadastrar cliente' }}
          </button>
        </div>

      </form>
    </div>

    <!-- Lista -->
    <div class="area-lista">

      <div class="topo-lista">
        <div>
          <h2>Clientes cadastrados</h2>
          <p>{{ clientes.length }} cliente(s) registrado(s)</p>
        </div>

        <input
          v-model="pesquisa"
          type="text"
          class="pesquisa"
          placeholder="Pesquisar cliente..."
        >
      </div>

      <p v-if="carregando">Carregando clientes...</p>

      <p v-if="mensagem && !mostrarFormulario" class="mensagem">
        {{ mensagem }}
      </p>

      <div
        v-if="!carregando && clientesFiltrados.length === 0 && !mensagem"
        class="vazio"
      >
        <h3>Nenhum cliente encontrado</h3>
        <p>Cadastre um novo cliente para começar.</p>
      </div>

      <div
        v-for="cliente in clientesFiltrados"
        :key="cliente.id"
        class="cliente"
      >

        <div class="dados-cliente">
          <div class="avatar">
            {{ cliente.nome?.charAt(0).toUpperCase() }}
          </div>

          <div>
            <strong>{{ cliente.nome }}</strong>
            <span>{{ cliente.email || 'Sem e-mail informado' }}</span>
          </div>
        </div>

        <div class="informacao">
          <small>TELEFONE</small>
          <p>{{ cliente.telefone || 'Não informado' }}</p>
        </div>

        <div class="informacao">
          <small>ENDEREÇO</small>
          <p>{{ cliente.endereco || 'Não informado' }}</p>
        </div>

        <div class="botoes">
          <button
            class="botao-editar"
            @click="editarCliente(cliente)"
          >
            Editar
          </button>

          <button
            class="botao-excluir"
            @click="excluirCliente(cliente.id)"
          >
            Excluir
          </button>
        </div>

      </div>

    </div>

  </div>
</template>

<style scoped>
.pagina-clientes {
  width: 100%;
}

.topo-pagina,
.topo-lista,
.topo-formulario {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.topo-pagina {
  margin-bottom: 28px;
}

h1 {
  font-size: 27px;
  margin-bottom: 7px;
}

p {
  color: #777;
  font-size: 13px;
}

button {
  cursor: pointer;
}

.botao-novo,
.botao-salvar {
  background: #171717;
  color: white;
  border: none;
  border-radius: 7px;
  padding: 12px 18px;
}

.formulario,
.area-lista {
  background: white;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  padding: 25px;
  margin-bottom: 25px;
}

.topo-formulario {
  margin-bottom: 25px;
  align-items: flex-start;
}

.topo-formulario h2,
.area-lista h2 {
  font-size: 19px;
  margin-bottom: 7px;
}

.fechar {
  border: none;
  background: none;
  font-size: 20px;
  color: #777;
}

.campos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.campo-grande {
  grid-column: span 2;
}

.campo label {
  font-size: 12px;
  font-weight: bold;
}

.campo input,
.pesquisa {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  outline: none;
  font-size: 13px;
}

.campo input:focus,
.pesquisa:focus {
  border-color: #777;
}

.acoes {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 25px;
}

.botao-cancelar {
  background: white;
  border: 1px solid #ddd;
  border-radius: 7px;
  padding: 12px 18px;
}

.topo-lista {
  margin-bottom: 20px;
}

.pesquisa {
  width: 260px;
}

.cliente {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1.5fr auto;
  align-items: center;
  gap: 15px;
  padding: 18px 0;
  border-bottom: 1px solid #eee;
}

.dados-cliente {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dados-cliente > div:last-child {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.dados-cliente strong {
  font-size: 13px;
}

.dados-cliente span {
  font-size: 11px;
  color: #777;
}

.avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #292929;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.informacao small {
  color: #888;
  font-size: 10px;
}

.informacao p {
  margin-top: 6px;
}

.botoes {
  display: flex;
  gap: 8px;
}

.botao-editar,
.botao-excluir {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 11px;
}

.botao-excluir {
  color: #a22;
}

.vazio {
  text-align: center;
  padding: 40px 10px;
}

.vazio h3 {
  margin-bottom: 8px;
}

.mensagem {
  color: #b22;
  margin-top: 12px;
}

@media (max-width: 850px) {
  .cliente {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 550px) {
  .topo-pagina,
  .topo-lista {
    align-items: flex-start;
    flex-direction: column;
  }

  .campos {
    grid-template-columns: 1fr;
  }

  .campo-grande {
    grid-column: span 1;
  }

  .pesquisa {
    width: 100%;
  }

  .cliente {
    grid-template-columns: 1fr;
  }

  .formulario,
  .area-lista {
    padding: 17px;
  }
}
</style>