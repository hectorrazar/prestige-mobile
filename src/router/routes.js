const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'inicio', component: () => import('@/pages/IndexPage.vue') },
      {
        path: 'anuncio/:id',
        name: 'anuncio-detalle',
        component: () => import('@/pages/IndexPage.vue'),
      },
      { path: 'second', component: () => import('@/pages/SecondPage.vue') },
      { path: 'nuevo-anuncio', component: () => import('@/pages/NuevoAnuncio.vue') },
      { path: 'estadisticas', component: () => import('@/pages/EstadisticasPage.vue') },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
