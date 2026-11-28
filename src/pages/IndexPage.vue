<template>
  <q-page class="q-pa-md">
    <!-- Barra de Ordenamiento, Filtro Rápido y Rango de Precio Condicional -->
    <div class="column q-mb-md q-gutter-y-sm">
      <!-- Fila 1: Ordenar por + Botón de Filtro justo a su derecha -->
      <div class="row items-center justify-between q-gutter-sm no-wrap">
        <q-btn-dropdown
          outline
          color="primary"
          icon="sort"
          :label="`Ordenar: ${etiquetaOrdenActual}`"
          class="bg-white col-grow"
          style="max-width: 280px"
          no-caps
        >
          <q-list style="min-width: 220px">
            <q-item
              v-for="opcion in opcionesOrden"
              :key="opcion.value"
              clickable
              v-close-popup
              :active="ordenSeleccionado === opcion.value"
              active-class="bg-blue-1 text-primary text-weight-bold"
              @click="ordenSeleccionado = opcion.value"
            >
              <q-item-section avatar>
                <q-icon :name="opcion.icon" size="20px" />
              </q-item-section>
              <q-item-section>{{ opcion.label }}</q-item-section>
              <q-item-section v-if="ordenSeleccionado === opcion.value" side>
                <q-icon name="check" color="primary" size="18px" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

        <!-- Botón de filtro siempre a la derecha de Ordenar -->
        <q-btn
          outline
          color="primary"
          icon="filter_alt"
          :label="$q.screen.gt.xs ? 'Filtros' : ''"
          class="lt-md bg-white"
          @click="toggleLeftDrawer"
        >
          <q-tooltip>Filtrar resultados</q-tooltip>
        </q-btn>
      </div>

      <!-- Fila 2: Rango de precio manual (Solo visible al elegir ordenar por precio) -->
      <div v-if="ordenPorPrecioActivo" class="row items-center q-gutter-xs no-wrap">
        <span class="text-caption text-grey-8 text-weight-medium q-mr-xs">Rango:</span>
        <q-input
          v-model.number="precioMin"
          type="number"
          min="0"
          dense
          outlined
          bg-color="white"
          prefix="$"
          placeholder="Mín"
          style="width: 105px"
        />
        <span class="text-grey-6">-</span>
        <q-input
          v-model.number="precioMax"
          type="number"
          min="0"
          dense
          outlined
          bg-color="white"
          prefix="$"
          placeholder="Máx"
          style="width: 105px"
        />
        <q-btn
          v-if="precioMin !== null || precioMax !== null"
          flat
          round
          dense
          size="sm"
          icon="close"
          color="grey-7"
          @click="limpiarPrecio"
        >
          <q-tooltip>Limpiar rango de precio</q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Indicador de carga mientras consulta Firebase -->
    <div v-if="cargando" class="row justify-center q-my-xl">
      <q-spinner-dots color="primary" size="50px" />
    </div>

    <!-- Mensaje si no hay anuncios o ningún teléfono coincide con los filtros -->
    <div v-else-if="telefonosFiltrados.length === 0" class="text-center q-my-xl text-grey-7">
      <q-icon name="smartphone" size="64px" color="grey-5" />
      <div class="text-h6 q-mt-sm">No se encontraron teléfonos</div>
      <div class="text-caption">Intenta cambiar los filtros o agrega un nuevo anuncio.</div>
    </div>

    <!-- Grilla de resultados -->
    <div v-else class="row q-col-gutter-md">
      <div v-for="tel in telefonosPaginados" :key="tel.id" class="col-6 col-sm-4 col-md-3">
        <q-card
          bordered
          class="column full-height overflow-hidden cursor-pointer card-hover"
          style="border-radius: 12px"
          @click="abrirDetalles(tel)"
        >
          <!-- Carrusel si tiene 2 o más fotos -->
          <q-carousel
            v-if="obtenerUrlsImagenes(tel).length > 1"
            v-model="slidesActivos[tel.id]"
            animated
            arrows
            navigation
            infinite
            :height="$q.screen.lt.sm ? '110px' : '135px'"
            control-color="primary"
            class="bg-grey-2"
            @click.stop
          >
            <q-carousel-slide
              v-for="(url, idx) in obtenerUrlsImagenes(tel)"
              :key="url"
              :name="idx"
              class="q-pa-xs flex flex-center"
            >
              <q-img :src="url" fit="contain" style="max-width: 100%; max-height: 100%" />
            </q-carousel-slide>
          </q-carousel>

          <!-- Imagen única si solo tiene 1 foto -->
          <q-img
            v-else
            :src="obtenerUrlsImagenes(tel)[0] || ''"
            :height="$q.screen.lt.sm ? '110px' : '135px'"
            fit="contain"
            class="bg-grey-2 full-width"
            :img-style="{ objectFit: 'contain', padding: '6px' }"
          >
            <template #error>
              <div class="absolute-full flex flex-center bg-grey-3 text-grey-7 text-caption">
                Sin imagen
              </div>
            </template>
          </q-img>

          <q-card-section class="col-grow q-pa-sm">
            <div class="row items-center justify-between q-gutter-xs no-wrap q-mb-xs">
              <q-badge color="primary" :label="tel.marca" class="text-caption" />
              <q-badge
                v-if="tel.estado === 'Refurbished'"
                outline
                color="teal-7"
                class="text-caption"
              >
                <q-icon name="eco" size="12px" class="q-mr-xs" />
                Refurb.
              </q-badge>
              <q-badge v-else outline color="secondary" :label="tel.estado" class="text-caption" />
            </div>

            <div class="text-subtitle2 text-weight-bold ellipsis">{{ tel.modelo }}</div>
            <div class="text-body2 text-green-8 text-weight-bold">
              ${{ Number(tel.precio).toFixed(2) }}
            </div>

            <div class="text-caption text-grey-7 ellipsis q-mt-xs" style="font-size: 11px">
              {{ tel.sistema }} • {{ tel.pantalla }}"
              <span v-if="tel.almacenamiento"> • {{ tel.almacenamiento }}</span>
              <span v-if="tel.ram"> / {{ tel.ram }}</span>
            </div>

            <div
              v-if="(tel.colores && tel.colores.length > 0) || tel.color"
              class="row items-center q-gutter-xs q-mt-xs"
            >
              <span
                v-for="col in tel.colores && tel.colores.length > 0 ? tel.colores : [tel.color]"
                :key="col"
                class="color-dot"
                :style="{ backgroundColor: obtenerColor(col) }"
              >
                <q-tooltip>{{ col }}</q-tooltip>
              </span>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="between" class="q-px-sm q-py-xs">
            <q-btn
              flat
              dense
              size="sm"
              color="grey-8"
              icon="visibility"
              :label="$q.screen.lt.sm ? '' : 'Detalles'"
              @click.stop="abrirDetalles(tel)"
            />
            <q-btn
              flat
              dense
              size="sm"
              color="primary"
              icon="add_shopping_cart"
              :label="$q.screen.lt.sm ? '' : 'Agregar'"
              @click.stop="agregarAlCarrito(tel)"
            />
          </q-card-actions>
        </q-card>
      </div>
    </div>

    <!-- Barra inferior de paginación y artículos por página -->
    <div
      v-if="telefonosFiltrados.length > 0"
      class="row items-center justify-between q-mt-lg q-pa-sm bg-white rounded-borders shadow-1 q-gutter-sm"
    >
      <!-- Selector de artículos por página y resumen -->
      <!-- Selector de artículos por página y resumen -->
      <div class="row items-center q-gutter-xs">
        <span class="text-caption text-grey-8">Mostrar:</span>
        <q-btn-dropdown
          outline
          dense
          color="primary"
          :label="String(itemsPorPagina)"
          menu-anchor="top start"
          menu-self="bottom start"
          class="bg-white q-px-sm"
          no-caps
        >
          <q-list style="min-width: 110px">
            <q-item
              v-for="opcion in opcionesPorPagina"
              :key="opcion"
              clickable
              v-close-popup
              :active="itemsPorPagina === opcion"
              active-class="bg-blue-1 text-primary text-weight-bold"
              @click="itemsPorPagina = opcion"
            >
              <q-item-section>{{ opcion }}</q-item-section>
              <q-item-section v-if="itemsPorPagina === opcion" side>
                <q-icon name="check" color="primary" size="18px" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <span class="text-caption text-grey-7 q-ml-xs">
          ({{ rangoMostrado }} de {{ telefonosFiltrados.length }})
        </span>
      </div>

      <!-- Controles de páginas -->
      <q-pagination
        v-if="totalPaginas > 1"
        v-model="paginaActual"
        :max="totalPaginas"
        :max-pages="$q.screen.lt.sm ? 4 : 6"
        direction-links
        boundary-links
        color="primary"
        active-design="unelevated"
        active-color="primary"
        active-text-color="white"
        size="sm"
      />
    </div>

    <!-- MODAL DE VER DETALLES (Responsivo Móvil + Escritorio) -->
    <q-dialog
      v-model="modalDetalles"
      seamless
      no-focus
      no-refocus
      :position="$q.screen.lt.sm ? 'bottom' : 'standard'"
      transition-show="slide-up"
      transition-hide="slide-down"
      style="z-index: 1500"
      content-style="top: 50px; z-index: 1500"
    >
      <q-card
        v-if="telefonoSeleccionado"
        bordered
        class="column no-wrap overflow-hidden shadow-12"
        :style="
          $q.screen.lt.sm
            ? 'width: 100vw; max-width: 100vw; height: calc(100dvh - 50px); max-height: calc(100dvh - 50px); border-radius: 16px 16px 0 0'
            : 'width: 860px; max-width: 95vw; max-height: calc(96dvh - 80px); border-radius: 16px'
        "
      >
        <!-- Barra superior fija -->
        <q-toolbar class="bg-primary text-white">
          <q-icon name="smartphone" size="24px" class="q-mr-sm" />
          <q-toolbar-title class="text-subtitle1 text-weight-bold ellipsis">
            {{ telefonoSeleccionado.marca }} {{ telefonoSeleccionado.modelo }}
          </q-toolbar-title>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-toolbar>

        <!-- Contenido desplazable -->
        <q-card-section class="col scroll q-pa-md q-pa-md-lg">
          <div class="row q-col-gutter-lg">
            <!-- COLUMNA IZQUIERDA: Galería de fotos grandes -->
            <div class="col-12 col-md-6">
              <q-carousel
                v-if="obtenerUrlsImagenes(telefonoSeleccionado).length > 1"
                v-model="slideModal"
                animated
                arrows
                navigation
                infinite
                :height="$q.screen.lt.sm ? '260px' : '340px'"
                control-color="primary"
                class="bg-grey-2 rounded-borders"
              >
                <q-carousel-slide
                  v-for="(url, idx) in obtenerUrlsImagenes(telefonoSeleccionado)"
                  :key="url"
                  :name="idx"
                  class="q-pa-sm flex flex-center"
                >
                  <q-img :src="url" fit="contain" style="max-width: 100%; max-height: 100%" />
                </q-carousel-slide>
              </q-carousel>

              <q-img
                v-else
                :src="obtenerUrlsImagenes(telefonoSeleccionado)[0] || ''"
                :height="$q.screen.lt.sm ? '260px' : '340px'"
                fit="contain"
                class="bg-grey-2 rounded-borders full-width"
                :img-style="{ objectFit: 'contain', padding: '12px' }"
              >
                <template #error>
                  <div class="absolute-full flex flex-center bg-grey-3 text-grey-7 text-caption">
                    Sin imagen disponible
                  </div>
                </template>
              </q-img>
            </div>

            <!-- COLUMNA DERECHA: Precio, especificaciones y descripción completa -->
            <div class="col-12 col-md-6 column justify-between">
              <div>
                <div class="row items-center q-gutter-xs q-mb-sm">
                  <q-badge color="primary" :label="telefonoSeleccionado.marca" />
                  <q-badge
                    v-if="telefonoSeleccionado.estado === 'Refurbished'"
                    outline
                    color="teal-7"
                  >
                    <q-icon name="eco" size="14px" class="q-mr-xs" />
                    Refurbished
                  </q-badge>
                  <q-badge v-else outline color="secondary" :label="telefonoSeleccionado.estado" />
                </div>

                <div class="text-h5 text-weight-bold text-grey-9">
                  {{ telefonoSeleccionado.modelo }}
                </div>

                <div class="text-h5 text-green-8 text-weight-bold q-my-sm">
                  ${{ Number(telefonoSeleccionado.precio).toFixed(2) }}
                </div>
                <div
                  v-if="
                    telefonoSeleccionado.vendedorNombre ||
                    telefonoSeleccionado.vendedorApellido ||
                    telefonoSeleccionado.vendedorTelefono
                  "
                  class="row items-center q-gutter-xs text-caption text-grey-7 q-mt-sm"
                >
                  <q-icon name="person" size="16px" color="primary" />
                  <span class="ellipsis">
                    {{ telefonoSeleccionado.vendedorNombre }}
                    {{ telefonoSeleccionado.vendedorApellido }}
                    <template v-if="telefonoSeleccionado.vendedorTelefono">
                      • {{ telefonoSeleccionado.vendedorTelefono }}</template
                    >
                  </span>
                </div>
                <q-separator class="q-my-md" />

                <!-- Ficha técnica en cuadrícula limpia -->
                <div class="text-subtitle2 text-weight-bold text-grey-8 q-mb-sm">
                  Especificaciones Técnicas
                </div>

                <div class="row q-col-gutter-sm text-body2">
                  <div class="col-6">
                    <div class="text-caption text-grey-6">Sistema Operativo</div>
                    <div class="text-weight-medium">{{ telefonoSeleccionado.sistema }}</div>
                  </div>
                  <div class="col-6">
                    <div class="text-caption text-grey-6">Pantalla</div>
                    <div class="text-weight-medium">{{ telefonoSeleccionado.pantalla }}"</div>
                  </div>
                  <div class="col-6">
                    <div class="text-caption text-grey-6">Almacenamiento</div>
                    <div class="text-weight-medium">
                      {{ telefonoSeleccionado.almacenamiento || 'No especificado' }}
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="text-caption text-grey-6">Memoria RAM</div>
                    <div class="text-weight-medium">
                      {{ telefonoSeleccionado.ram || 'No especificado' }}
                    </div>
                  </div>
                </div>

                <!-- Colores disponibles con selector clicable -->
                <div
                  v-if="
                    (telefonoSeleccionado.colores && telefonoSeleccionado.colores.length > 0) ||
                    telefonoSeleccionado.color
                  "
                  class="q-mt-md"
                >
                  <div class="text-caption text-grey-6 q-mb-xs">
                    Elige un color:
                    <strong class="text-grey-9">{{ colorSeleccionadoModal }}</strong>
                  </div>
                  <div class="row q-gutter-xs">
                    <q-chip
                      v-for="col in telefonoSeleccionado.colores &&
                      telefonoSeleccionado.colores.length > 0
                        ? telefonoSeleccionado.colores
                        : [telefonoSeleccionado.color]"
                      :key="col"
                      clickable
                      dense
                      :outline="colorSeleccionadoModal !== col"
                      :color="colorSeleccionadoModal === col ? 'primary' : 'grey-8'"
                      :text-color="colorSeleccionadoModal === col ? 'white' : 'grey-9'"
                      size="sm"
                      @click="colorSeleccionadoModal = col"
                    >
                      <span
                        class="color-dot q-mr-xs"
                        :style="{ backgroundColor: obtenerColor(col) }"
                      />
                      {{ col }}
                    </q-chip>
                  </div>
                </div>

                <!-- Descripción completa sin recorte de líneas -->
                <div v-if="telefonoSeleccionado.descripcion" class="q-mt-md">
                  <div class="text-subtitle2 text-weight-bold text-grey-8 q-mb-xs">Descripción</div>
                  <p
                    class="text-body2 text-grey-8 q-mb-none"
                    style="white-space: pre-line; line-height: 1.5"
                  >
                    {{ telefonoSeleccionado.descripcion }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <!-- Pie fijo con botones de acción -->
        <q-card-actions align="right" class="q-pa-md bg-grey-1">
          <q-btn flat label="Cerrar" color="grey-8" v-close-popup />
          <q-btn
            unelevated
            color="primary"
            icon="add_shopping_cart"
            label="Agregar al carrito"
            @click="agregarAlCarrito(telefonoSeleccionado, colorSeleccionadoModal)"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, inject, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { obtenerColor } from '../utils/ColoresCel.js'

// 1. Recibimos las variables reactivas desde MainLayout.vue
const searchQuery = inject('searchQuery', ref(''))
const Nuevo = inject('Nuevo', ref(false))
const SemiNuevo = inject('SemiNuevo', ref(false))
const estadoSeleccionado = inject('estadoSeleccionado', ref([]))
const marcasSeleccionadas = inject('marcasSeleccionadas', ref([]))
const sistemasSeleccionados = inject('sistemasSeleccionados', ref([]))
const pantallasSeleccionadas = inject('pantallasSeleccionadas', ref([]))
const telefonos = inject('telefonos', ref([]))
const cargando = inject('cargandoTelefonos', ref(false))
const slidesActivos = ref({})
const $q = useQuasar()
const modalDetalles = ref(false)
const telefonoSeleccionado = ref(null)
const slideModal = ref(0)
const agregarAlCarrito = inject('agregarAlCarrito', () => {})
const colorSeleccionadoModal = ref('')
const toggleLeftDrawer = inject('toggleLeftDrawer', () => {})
const leftDrawerOpen = inject('leftDrawerOpen', ref(false))
const ordenSeleccionado = ref('recientes')
const precioMin = ref(null)
const precioMax = ref(null)
const paginaActual = ref(1)
const itemsPorPagina = ref($q.screen.lt.sm ? 4 : 8)
const opcionesPorPagina = computed(() => ($q.screen.lt.sm ? [4, 8, 12, 16] : [8, 12, 16, 24]))
const route = useRoute()
const router = useRouter()

const opcionesOrden = [
  { label: 'Más recientes', value: 'recientes', icon: 'schedule' },
  { label: 'Precio: menor a mayor', value: 'precio_asc', icon: 'arrow_upward' },
  { label: 'Precio: mayor a menor', value: 'precio_desc', icon: 'arrow_downward' },
  { label: 'Nombre: A - Z', value: 'nombre_asc', icon: 'sort_by_alpha' },
]

const etiquetaOrdenActual = computed(() => {
  const encontrada = opcionesOrden.find((op) => op.value === ordenSeleccionado.value)
  return encontrada ? encontrada.label : 'Más recientes'
})

function limpiarPrecio() {
  precioMin.value = null
  precioMax.value = null
}

watch(
  telefonos,
  (lista) => {
    lista.forEach((tel) => {
      if (slidesActivos.value[tel.id] === undefined) {
        slidesActivos.value[tel.id] = 0
      }
    })
  },
  { immediate: true },
)

watch(searchQuery, () => {
  if (modalDetalles.value) {
    modalDetalles.value = false
  }
})

watch(leftDrawerOpen, (abierto) => {
  if (abierto && $q.screen.lt.sm && modalDetalles.value) {
    modalDetalles.value = false
  }
})

watch(
  () => $q.screen.lt.sm,
  (esMovil) => {
    itemsPorPagina.value = esMovil ? 4 : 8
  },
)

const ordenPorPrecioActivo = computed(
  () => ordenSeleccionado.value === 'precio_asc' || ordenSeleccionado.value === 'precio_desc',
)

watch(ordenSeleccionado, (nuevoOrden) => {
  if (nuevoOrden !== 'precio_asc' && nuevoOrden !== 'precio_desc') {
    limpiarPrecio()
  }
})

function abrirDetalles(tel) {
  telefonoSeleccionado.value = tel
  slideModal.value = slidesActivos.value[tel.id] || 0
  colorSeleccionadoModal.value =
    Array.isArray(tel.colores) && tel.colores.length > 0 ? tel.colores[0] : tel.color || ''
  modalDetalles.value = true

  if (route.params.id !== tel.id) {
    router.push(`/anuncio/${tel.id}`)
  }
}

// Cuando se cierra el modal (con la X, Cerrar o tecla ESC), vuelve la URL a #/
watch(modalDetalles, (abierto) => {
  if (!abierto && route.params.id) {
    router.push('/')
  }
})

// Si entran directo con enlace #/anuncio/ID o usan los botones Atrás/Adelante del navegador
watch(
  [() => route.params.id, telefonos],
  ([idUrl, lista]) => {
    if (idUrl) {
      const encontrado = lista.find((item) => item.id === idUrl)
      if (encontrado && (!modalDetalles.value || telefonoSeleccionado.value?.id !== idUrl)) {
        abrirDetalles(encontrado)
      }
    } else if (modalDetalles.value) {
      modalDetalles.value = false
    }
  },
  { immediate: true },
)

function obtenerUrlsImagenes(tel) {
  if (!tel.couchId) return []
  if (Array.isArray(tel.imagenes) && tel.imagenes.length > 0) {
    return tel.imagenes.map(
      (nombre) => `http://localhost:5984/fpi-imagenes/${tel.couchId}/${nombre}`,
    )
  }
  if (tel.nombreImagen) {
    return [`http://localhost:5984/fpi-imagenes/${tel.couchId}/${tel.nombreImagen}`]
  }
  return []
}

//Filtrado reactivo combinado (Barra superior + Switches + Checkboxes laterales)

const telefonosFiltrados = computed(() => {
  const filtrados = telefonos.value.filter((tel) => {
    const texto = searchQuery.value.trim().toLowerCase()
    const coincideTexto =
      !texto ||
      (tel.modelo && tel.modelo.toLowerCase().includes(texto)) ||
      (tel.marca && tel.marca.toLowerCase().includes(texto))

    let coincideSwitch = true
    if (Nuevo.value && !SemiNuevo.value) {
      coincideSwitch = tel.estado === 'Nuevo'
    } else if (!Nuevo.value && SemiNuevo.value) {
      coincideSwitch = tel.estado === 'SemiNuevo'
    } else if (Nuevo.value && SemiNuevo.value) {
      coincideSwitch = tel.estado === 'Nuevo' || tel.estado === 'SemiNuevo'
    }

    const coincideEstado =
      estadoSeleccionado.value.length === 0 || estadoSeleccionado.value.includes(tel.estado)

    const coincideMarca =
      marcasSeleccionadas.value.length === 0 || marcasSeleccionadas.value.includes(tel.marca)

    const coincideSistema =
      sistemasSeleccionados.value.length === 0 || sistemasSeleccionados.value.includes(tel.sistema)

    const coincidePantalla =
      pantallasSeleccionadas.value.length === 0 ||
      pantallasSeleccionadas.value.includes(String(tel.pantalla))

    // Validación de rango de precio manual
    const precioTel = Number(tel.precio) || 0
    const minValido =
      precioMin.value === null || precioMin.value === '' || precioTel >= Number(precioMin.value)
    const maxValido =
      precioMax.value === null || precioMax.value === '' || precioTel <= Number(precioMax.value)

    return (
      coincideTexto &&
      coincideSwitch &&
      coincideEstado &&
      coincideMarca &&
      coincideSistema &&
      coincidePantalla &&
      minValido &&
      maxValido
    )
  })

  if (ordenSeleccionado.value === 'precio_asc') {
    return [...filtrados].sort((a, b) => Number(a.precio) - Number(b.precio))
  }
  if (ordenSeleccionado.value === 'precio_desc') {
    return [...filtrados].sort((a, b) => Number(b.precio) - Number(a.precio))
  }
  if (ordenSeleccionado.value === 'nombre_asc') {
    return [...filtrados].sort((a, b) =>
      `${a.marca} ${a.modelo}`.localeCompare(`${b.marca} ${b.modelo}`),
    )
  }
  return filtrados
})

const totalPaginas = computed(() =>
  Math.max(1, Math.ceil(telefonosFiltrados.value.length / itemsPorPagina.value)),
)

const telefonosPaginados = computed(() => {
  const inicio = (paginaActual.value - 1) * itemsPorPagina.value
  const fin = inicio + itemsPorPagina.value
  return telefonosFiltrados.value.slice(inicio, fin)
})

const rangoMostrado = computed(() => {
  const total = telefonosFiltrados.value.length
  if (total === 0) return '0-0'
  const inicio = (paginaActual.value - 1) * itemsPorPagina.value + 1
  const fin = Math.min(paginaActual.value * itemsPorPagina.value, total)
  return `${inicio}-${fin}`
})

// Regresa a la página 1 si cambian los filtros, búsqueda o cantidad por página
watch(
  [
    searchQuery,
    Nuevo,
    SemiNuevo,
    estadoSeleccionado,
    marcasSeleccionadas,
    sistemasSeleccionados,
    pantallasSeleccionadas,
    precioMin,
    precioMax,
    ordenSeleccionado,
    itemsPorPagina,
  ],
  () => {
    paginaActual.value = 1
  },
  { deep: true },
)

// Scroll suave hacia arriba al cambiar de página
watch(paginaActual, () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
})
</script>
<style scoped>
.color-dot {
  display: inline-block;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1px solid #bdbdbd;
  vertical-align: middle;
}

.card-hover {
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}
.card-hover:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}
</style>
