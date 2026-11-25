<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const email = ref('')
const senha = ref('')
const mensagem = ref('')

async function fazerLogin() {
  mensagem.value = ''

  try {
    const resposta = await fetch('http://localhost:5042/api/Login/entrar', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        senha: senha.value
      })
    })

    if (!resposta.ok) {
      mensagem.value = 'E-mail ou senha incorretos.'
      return
    }

    const dados = await resposta.json()

    localStorage.setItem('usuario', JSON.stringify(dados))
    localStorage.setItem('loginHora', Date.now().toString())

    router.push('/dashboard')

  } catch (erro) {
    mensagem.value = 'Não foi possível conectar com o servidor.'
  }
}
</script>

<template>
  <div class="login">
    <div class="caixa">

      <h1>MÓVEIS MEDEIROS</h1>
      <p>Gestão de Obras e Montagem</p>

      <h2>Entrar</h2>

      <form @submit.prevent="fazerLogin">

        <label>E-mail</label>
        <input
          type="email"
          v-model="email"
          placeholder="Digite seu e-mail"
          required
        >

        <label>Senha</label>
        <input
          type="password"
          v-model="senha"
          placeholder="Digite sua senha"
          required
        >

        <button type="submit">Entrar</button>

        <p class="mensagem">{{ mensagem }}</p>

      </form>

    </div>
  </div>
</template>

<style scoped>
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f1f1f1;
}

.caixa {
  background: white;
  padding: 35px;
  width: 360px;
  border-radius: 10px;
  box-shadow: 0 0 10px #ccc;
}

h1 {
  font-size: 23px;
  color: #242424;
}

.caixa > p {
  color: #777;
}

h2 {
  margin: 30px 0 20px;
}

form {
  display: flex;
  flex-direction: column;
}

label {
  margin-bottom: 5px;
}

input {
  padding: 11px;
  margin-bottom: 18px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

button {
  padding: 12px;
  background: #171717;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.mensagem {
  color: red;
}
</style>