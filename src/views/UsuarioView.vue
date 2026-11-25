<script setup>
import { ref, onMounted } from 'vue'

const usuarios = ref([])

const nome = ref('')
const telefone = ref('')
const email = ref('')
const senha = ref('')
const perfil = ref('')

const mensagem = ref('')

async function buscarUsuarios() {
  mensagem.value = ''

  try {
    const resposta = await fetch('http://localhost:5042/api/Usuario')

    if (!resposta.ok) {
      mensagem.value = 'Erro ao buscar usuários.'
      return
    }

    usuarios.value = await resposta.json()

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

async function cadastrarUsuario() {
  mensagem.value = ''

  try {
    const resposta = await fetch('http://localhost:5042/api/Usuario', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nome: nome.value,
        telefone: telefone.value,
        email: email.value,
        senha: senha.value,
        perfil: perfil.value
      })
    })

    if (!resposta.ok) {
      mensagem.value = 'Erro ao cadastrar usuário.'
      return
    }

    alert('Usuário cadastrado com sucesso!')

    nome.value = ''
    telefone.value = ''
    email.value = ''
    senha.value = ''
    perfil.value = ''

    buscarUsuarios()

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

async function alterarStatus(usuario) {
  try {
    const resposta = await fetch(`http://localhost:5042/api/Usuario/${usuario.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nome: usuario.nome,
        telefone: usuario.telefone,
        email: usuario.email,
        perfil: usuario.perfil,
        ativo: !usuario.ativo
      })
    })

    if (!resposta.ok) {
      mensagem.value = 'Erro ao atualizar usuário.'
      return
    }

    buscarUsuarios()

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}

onMounted(() => {
  buscarUsuarios()
})
</script>

<template>
  <div>

    <h1>Usuários</h1>
    <p>Gerencie os usuários que possuem acesso ao sistema.</p>

    <section class="bloco">

      <h2>Novo usuário</h2>

      <form @submit.prevent="cadastrarUsuario">

        <div class="campos">

          <div>
            <label>Nome</label>
            <input v-model="nome" required placeholder="Nome completo">
          </div>

          <div>
            <label>Telefone</label>
            <input v-model="telefone" placeholder="Telefone">
          </div>

          <div>
            <label>E-mail</label>
            <input v-model="email" type="email" required placeholder="E-mail">
          </div>

          <div>
            <label>Senha</label>
            <input v-model="senha" type="password" required placeholder="Senha">
          </div>

          <div>
            <label>Perfil</label>
            <select v-model="perfil" required>
              <option value="">Selecione</option>
              <option value="Administrador">Administrador</option>
              <option value="Gestor">Gestor</option>
              <option value="Produção">Produção</option>
              <option value="Montador">Montador</option>
              <option value="Consultor">Consultor</option>
              <option value="Recepção">Recepção</option>
            </select>
          </div>

        </div>

        <button type="submit">Cadastrar usuário</button>

      </form>

    </section>

    <p class="mensagem">{{ mensagem }}</p>

    <section class="bloco">

      <h2>Usuários cadastrados</h2>

      <div
        v-for="usuario in usuarios"
        :key="usuario.id"
        class="usuario"
      >

        <div>
          <strong>{{ usuario.nome }}</strong>

          <p>{{ usuario.email }}</p>

          <small>{{ usuario.perfil }}</small>
        </div>

        <div class="acoes">

          <span :class="usuario.ativo ? 'ativo' : 'inativo'">
            {{ usuario.ativo ? 'Ativo' : 'Inativo' }}
          </span>

          <button @click="alterarStatus(usuario)">
            {{ usuario.ativo ? 'Desativar' : 'Ativar' }}
          </button>

        </div>

      </div>

      <p v-if="usuarios.length === 0">
        Nenhum usuário cadastrado.
      </p>

    </section>

  </div>
</template>

<style scoped>
.bloco {
  background: white;
  border: 1px solid #ddd;
  border-radius: 10px;
  padding: 25px;
  margin-top: 25px;
}

.campos {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

label {
  display: block;
  margin: 12px 0 7px;
  font-weight: bold;
}

input,
select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 7px;
}

form button {
  margin-top: 22px;
  padding: 13px 20px;
  background: #171717;
  color: white;
  border: none;
  border-radius: 7px;
  cursor: pointer;
}

.usuario {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 0;
  border-bottom: 1px solid #eee;
  gap: 15px;
}

.usuario p {
  color: #777;
  margin: 7px 0;
}

.usuario small {
  color: #888;
}

.acoes {
  display: flex;
  align-items: center;
  gap: 12px;
}

.acoes button {
  padding: 9px 12px;
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  cursor: pointer;
}

.ativo {
  color: green;
}

.inativo {
  color: red;
}

.mensagem {
  color: red;
}

@media (max-width: 650px) {
  .campos {
    grid-template-columns: 1fr;
  }

  .usuario {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>