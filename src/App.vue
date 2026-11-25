<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

function sair() {
  localStorage.removeItem('usuario')
  localStorage.removeItem('loginHora')

  router.push('/')
}
</script>

<template>
  <div v-if="route.path !== '/'" class="layout">

    <aside class="menu">

      <div class="logo">
        <h2>MÓVEIS MEDEIROS</h2>
        <small>MÓVEIS PLANEJADOS</small>
      </div>

      <nav>
        <router-link to="/dashboard">Dashboard</router-link>
        <router-link to="/clientes">Clientes</router-link>
        <router-link to="/obras">Obras</router-link>
        <router-link to="/documentos">Documentos</router-link>
        <router-link to="/historico">Histórico</router-link>
        <router-link to="/usuarios">Usuários</router-link>
      </nav>

      <div class="rodape-menu">
        Sistema interno de gestão
      </div>

    </aside>

    <div class="principal">

      <header class="topo">
        <div>
          <strong>Gestão de Obras e Montagem</strong>
          <small>Sistema interno</small>
        </div>

        <button @click="sair">Sair</button>
      </header>

      <main>
        <router-view />
      </main>

    </div>

  </div>

  <router-view v-else />
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f1f1f1;
  color: #222;
}

.layout {
  display: flex;
  min-height: 100vh;
}

.menu {
  width: 245px;
  min-width: 245px;
  background: #090b0e;
  color: white;
  padding: 25px 15px;
  display: flex;
  flex-direction: column;
}

.logo {
  padding: 10px;
  border-bottom: 1px solid #333;
  margin-bottom: 25px;
}

.logo h2 {
  font-size: 16px;
  margin: 0;
}

.logo small {
  display: block;
  color: #aaa;
  margin-top: 7px;
  font-size: 10px;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

nav a {
  padding: 14px;
  color: #ddd;
  text-decoration: none;
  border-radius: 7px;
  font-size: 14px;
}

nav a:hover,
nav a.router-link-active {
  background: #343638;
  color: white;
}

.rodape-menu {
  margin-top: auto;
  color: #888;
  font-size: 11px;
  padding: 10px;
}

.principal {
  flex: 1;
  min-width: 0;
}

.topo {
  height: 70px;
  background: white;
  border-bottom: 1px solid #ddd;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
}

.topo small {
  display: block;
  color: #888;
  margin-top: 5px;
}

.topo button {
  padding: 10px 20px;
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  cursor: pointer;
}

main {
  padding: 30px;
}

@media (max-width: 700px) {
  .menu {
    width: 145px;
    min-width: 145px;
    padding: 12px 7px;
  }

  .logo h2 {
    font-size: 11px;
  }

  nav a {
    font-size: 12px;
    padding: 12px 7px;
  }

  main {
    padding: 15px;
  }

  .topo {
    padding: 0 12px;
  }
}
</style>