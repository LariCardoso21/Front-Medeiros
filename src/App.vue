<script setup>
import { ref } from 'vue'

const menuAberto = ref(false)

function alternarMenu() {
  menuAberto.value = !menuAberto.value
}

function fecharMenu() {
  menuAberto.value = false
}
</script>

<template>
  <div class="layout">

    <button class="botao-menu" @click="alternarMenu">
      ⋮
    </button>

    <div
      v-if="menuAberto"
      class="fundo-menu"
      @click="fecharMenu"
    ></div>

    <aside :class="['sidebar', { 'sidebar-aberta': menuAberto }]">

      <div class="logo">
        <h3>MÓVEIS MEDEIROS</h3>
        <span>MÓVEIS PLANEJADOS</span>
      </div>

      <nav class="menu">
        <router-link to="/dashboard" @click="fecharMenu">
          Dashboard
        </router-link>

        <router-link to="/clientes" @click="fecharMenu">
          Clientes
        </router-link>

        <router-link to="/obras" @click="fecharMenu">
          Obras
        </router-link>

        <router-link to="/documentos" @click="fecharMenu">
          Documentos
        </router-link>

        <router-link to="/historico" @click="fecharMenu">
          Histórico
        </router-link>

        <router-link to="/usuarios" @click="fecharMenu">
          Usuários
        </router-link>
      </nav>

    </aside>

    <main class="conteudo">
      <router-view />
    </main>

  </div>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
}

.layout {
  min-height: 100vh;
}


.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 220px;
  height: 100vh;
  background: #090b0f;
  color: white;
  z-index: 1000;
}

.logo {
  padding: 20px 15px;
  border-bottom: 1px solid #292929;
  text-align: center;
}

.logo h3 {
  font-size: 14px;
  margin: 0 0 5px;
}

.logo span {
  font-size: 10px;
  color: #aaa;
}

.menu {
  display: flex;
  flex-direction: column;
  padding-top: 15px;
}

.menu a {
  padding: 15px;
  color: white;
  text-decoration: none;
  font-size: 14px;
}

.menu a:hover,
.menu a.router-link-active {
  background: #25282e;
}


.conteudo {
  margin-left: 220px;
  min-height: 100vh;
}



.botao-menu {
  display: none;
  position: fixed;
  top: 10px;
  left: 10px;
  width: 40px;
  height: 40px;
  background: #090b0f;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 27px;
  cursor: pointer;
  z-index: 1002;
}

/* FUNDO DO MENU MOBILE */

.fundo-menu {
  display: none;
}

/* RESPONSIVIDADE */

@media (max-width: 768px) {

  .botao-menu {
    display: block;
  }

  .sidebar {
    left: -250px;
    width: 230px;
    transition: left 0.3s ease;
  }

  .sidebar.sidebar-aberta {
    left: 0;
  }

  .fundo-menu {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 999;
  }

  .conteudo {
    margin-left: 0;
    width: 100%;
  }
}
</style>