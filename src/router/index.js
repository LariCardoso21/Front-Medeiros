import { createRouter, createWebHistory } from 'vue-router'

import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import ClientesView from '../views/ClientesView.vue'
import ObrasView from '../views/ObrasView.vue'
import ObraDetalhesView from '../views/ObraDetalhesView.vue'
import DocumentosView from '../views/DocumentosView.vue'
import HistoricoView from '../views/HistoricoView.vue'
import UsuariosView from '../views/UsuarioView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      component: LoginView
    },
    {
      path: '/dashboard',
      component: DashboardView
    },
    { path: '/clientes',
      component: ClientesView

    },
    {
      path: '/obras',
      component: ObrasView
    },
    {
      path: '/obras/:id',
      component: ObraDetalhesView
    },
    {
      path: '/documentos',
      component: DocumentosView
    },
    {
      path: '/historico',
      component: HistoricoView
    },
    {
      path: '/usuarios',
      component: UsuariosView
    }
  ]
})

export default router