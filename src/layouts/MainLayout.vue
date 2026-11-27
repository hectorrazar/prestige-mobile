<template>
  <q-layout view="hHh Lpr fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar class="q-py-xs">
        <!-- Botón izquierdo: abre/cierra filtros -->
        <q-btn
          flat
          dense
          round
          :icon="$q.screen.lt.sm ? 'filter_list' : 'menu'"
          aria-label="Filtros"
          @click="toggleLeftDrawer"
        />

        <!-- Título (se oculta en móvil muy pequeño para dar espacio al buscador) -->
        <q-toolbar-title class="text-weight-bold text-subtitle1 no-wrap q-mr-md gt-xs">
          Prestige Mobile
        </q-toolbar-title>

        <!-- Buscador Central -->
        <q-input
          v-model="searchQuery"
          dense
          outlined
          rounded
          bg-color="white"
          placeholder="Buscar teléfono..."
          class="col-grow q-mx-sm"
          style="max-width: 450px"
          @keyup.enter="ejecutarBusqueda"
        >
          <template #prepend>
            <q-icon name="search" color="grey-7" class="cursor-pointer" @click="ejecutarBusqueda" />
          </template>
          <template v-if="searchQuery" #append>
            <q-icon name="close" color="grey-6" class="cursor-pointer" @click="searchQuery = ''" />
          </template>
        </q-input>

        <q-space class="gt-xs" />

        <!-- NAVEGACIÓN ESCRITORIO (gt-xs) -->
        <div class="row items-center q-gutter-x-sm no-wrap gt-xs">
          <q-btn flat label="Inicio" to="/" />
          <q-btn flat label="Estadísticas" to="/estadisticas" />
          <q-btn round flat icon="add_circle_outline" size="md" to="/nuevo-anuncio">
            <q-tooltip>Nuevo Anuncio</q-tooltip>
          </q-btn>
          <q-btn flat round icon="shopping_cart" @click="rightDrawerOpen = !rightDrawerOpen">
            <q-badge
              v-if="totalArticulos > 0"
              color="red-6"
              floating
              rounded
              :label="totalArticulos"
            />
            <q-tooltip>Carrito de compras</q-tooltip>
          </q-btn>
        </div>

        <!-- BOTÓN MENÚ MÓVIL DERECHA (lt-sm) -->
        <q-btn
          flat
          dense
          round
          icon="menu"
          class="lt-sm q-ml-xs"
          aria-label="Menú principal"
          @click="mobileNavDrawerOpen = !mobileNavDrawerOpen"
        >
          <q-badge
            v-if="totalArticulos > 0"
            color="red-6"
            floating
            rounded
            :label="totalArticulos"
          />
        </q-btn>
      </q-toolbar>
    </q-header>

    <!-- Drawer de Filtros (Izquierda) -->
    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="bg-grey-1">
      <div class="column full-height no-wrap">
        <!-- Encabezado superior visible SOLO en móvil/tablet (lt-md) -->
        <q-toolbar class="bg-primary text-white lt-md">
          <q-icon name="filter_alt" size="22px" class="q-mr-sm" />
          <q-toolbar-title class="text-subtitle1 text-weight-bold"> Filtros </q-toolbar-title>
          <q-btn flat round dense icon="close" @click="leftDrawerOpen = false" />
        </q-toolbar>

        <q-scroll-area class="col q-pa-md">
          <!-- Estado -->
          <q-card flat bordered class="q-mb-md overflow-hidden" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 q-pa-sm text-weight-bold"> Estado </q-card-section>
            <q-separator />
            <q-card-section class="q-pa-xs">
              <div
                v-for="item in estadoLista"
                :key="item.nombre"
                class="row items-center justify-between q-my-xs"
              >
                <q-checkbox v-model="estadoSeleccionado" :val="item.nombre" dense>
                  <span class="row items-center">
                    {{ item.nombre }}
                    <q-icon
                      v-if="item.nombre === 'Refurbished'"
                      name="eco"
                      color="teal-7"
                      size="16px"
                      class="q-ml-xs"
                    />
                  </span>
                </q-checkbox>
                <span class="text-caption text-weight-bold">{{ item.cantidad }}</span>
              </div>
            </q-card-section>
          </q-card>

          <!-- Filtro Marca -->
          <q-card flat bordered class="q-mb-md overflow-hidden" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 q-pa-sm text-weight-bold"> Marca </q-card-section>
            <q-separator />
            <q-card-section class="q-pa-xs">
              <div
                v-for="item in marcasLista"
                :key="item.nombre"
                class="row items-center justify-between q-my-xs"
              >
                <q-checkbox
                  v-model="marcasSeleccionadas"
                  :val="item.nombre"
                  :label="item.nombre"
                  dense
                />
                <span class="text-caption text-weight-bold">{{ item.cantidad }}</span>
              </div>
            </q-card-section>
          </q-card>

          <!-- Filtro Sistema -->
          <q-card flat bordered class="q-mb-md overflow-hidden" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 q-pa-sm text-weight-bold"> Sistema </q-card-section>
            <q-separator />
            <q-card-section class="q-pa-xs">
              <div
                v-for="item in sistemasLista"
                :key="item.nombre"
                class="row items-center justify-between q-my-xs"
              >
                <q-checkbox
                  v-model="sistemasSeleccionados"
                  :val="item.nombre"
                  :label="item.nombre"
                  dense
                />
                <span class="text-caption text-weight-bold">{{ item.cantidad }}</span>
              </div>
            </q-card-section>
          </q-card>

          <!-- Filtro Pantalla -->
          <q-card flat bordered class="q-mb-md overflow-hidden" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 q-pa-sm text-weight-bold"> Pantalla </q-card-section>
            <q-separator />
            <q-card-section class="q-pa-xs">
              <div
                v-for="item in pantallasLista"
                :key="item.tamanio"
                class="row items-center q-my-xs"
              >
                <q-checkbox
                  v-model="pantallasSeleccionadas"
                  :val="item.tamanio"
                  :label="item.tamanio"
                  dense
                />
              </div>
            </q-card-section>
          </q-card>
        </q-scroll-area>
      </div>
    </q-drawer>

    <!-- Drawer del Carrito (Derecha) -->
    <q-drawer
      v-model="rightDrawerOpen"
      side="right"
      overlay
      bordered
      :width="360"
      class="bg-grey-1"
    >
      <div class="column full-height no-wrap">
        <!-- Encabezado del carrito -->
        <q-toolbar class="bg-primary text-white">
          <q-icon name="shopping_cart" size="22px" class="q-mr-sm" />
          <q-toolbar-title class="text-subtitle1 text-weight-bold">
            Mi Carrito ({{ totalArticulos }})
          </q-toolbar-title>
          <q-btn flat round dense icon="close" @click="rightDrawerOpen = false" />
        </q-toolbar>

        <!-- Lista de artículos -->
        <q-scroll-area class="col q-pa-md">
          <div v-if="carrito.length === 0" class="text-center q-my-xl text-grey-6">
            <q-icon name="remove_shopping_cart" size="56px" color="grey-4" />
            <div class="text-subtitle1 q-mt-sm">Tu carrito está vacío</div>
            <div class="text-caption">Agrega teléfonos desde el catálogo.</div>
          </div>

          <q-list v-else separator class="bg-white rounded-borders shadow-1">
            <q-item v-for="(item, idx) in carrito" :key="item.clave" class="q-py-md">
              <q-item-section avatar>
                <q-avatar rounded size="54px" class="bg-grey-2">
                  <img
                    v-if="item.imagen"
                    :src="item.imagen"
                    style="object-fit: contain; padding: 4px"
                  />
                  <q-icon v-else name="smartphone" color="grey-6" />
                </q-avatar>
              </q-item-section>

              <q-item-section>
                <q-item-label class="text-weight-bold ellipsis">
                  {{ item.marca }} {{ item.modelo }}
                </q-item-label>
                <q-item-label v-if="item.color" caption>
                  Color: <span class="text-weight-medium">{{ item.color }}</span>
                </q-item-label>
                <q-item-label class="text-green-8 text-weight-bold q-mt-xs">
                  ${{ (item.precio * item.cantidad).toFixed(2) }}
                </q-item-label>

                <!-- Controles de cantidad -->
                <div class="row items-center q-gutter-xs q-mt-xs">
                  <q-btn
                    round
                    dense
                    flat
                    size="xs"
                    icon="remove"
                    color="grey-8"
                    @click="cambiarCantidad(idx, -1)"
                  />
                  <span class="text-body2 text-weight-bold q-px-xs">{{ item.cantidad }}</span>
                  <q-btn
                    round
                    dense
                    flat
                    size="xs"
                    icon="add"
                    color="primary"
                    @click="cambiarCantidad(idx, 1)"
                  />
                </div>
              </q-item-section>

              <q-item-section side top>
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  icon="delete_outline"
                  color="negative"
                  @click="eliminarDelCarrito(idx)"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-scroll-area>

        <!-- Resumen y total abajo -->
        <div v-if="carrito.length > 0" class="q-pa-md bg-white border-top">
          <div class="row justify-between items-center q-mb-md">
            <span class="text-subtitle1 text-grey-8">Total a pagar:</span>
            <span class="text-h6 text-weight-bold text-green-8">
              ${{ totalPrecio.toFixed(2) }}
            </span>
          </div>

          <q-btn
            unelevated
            color="primary"
            class="full-width q-mb-xs"
            icon="check_circle"
            label="Finalizar Compra"
            @click="finalizarCompra"
          />
          <q-btn
            flat
            dense
            color="grey-7"
            class="full-width"
            label="Vaciar carrito"
            @click="vaciarCarrito"
          />
        </div>
      </div>
    </q-drawer>

    <!-- Drawer Menú Principal Móvil (Derecha) -->
    <!-- Drawer Menú Principal Móvil (Derecha) -->
    <q-drawer
      v-model="mobileNavDrawerOpen"
      side="right"
      overlay
      bordered
      :width="290"
      class="bg-grey-2"
    >
      <div class="column full-height no-wrap">
        <!-- Encabezado del menú móvil -->
        <div class="row items-center justify-between q-pa-md bg-primary text-white">
          <div class="row items-center no-wrap">
            <q-icon name="campaign" size="26px" class="q-mr-sm" />
            <span class="text-subtitle1 text-weight-bold">Prestige-Mobile</span>
          </div>
          <q-btn flat round dense icon="close" @click="mobileNavDrawerOpen = false" />
        </div>

        <q-separator />

        <!-- Contenido desplazable: Navegación arriba + Footer académico abajo del todo -->
        <q-scroll-area class="col">
          <div class="column justify-between" style="min-height: calc(100dvh - 58px)">
            <!-- Opciones de navegación -->
            <q-list separator class="text-body1 text-weight-medium bg-white">
              <q-item
                clickable
                v-ripple
                to="/"
                exact
                active-class="bg-blue-1 text-primary text-weight-bold"
                @click="mobileNavDrawerOpen = false"
              >
                <q-item-section avatar>
                  <q-icon name="home" />
                </q-item-section>
                <q-item-section class="text-left">Inicio</q-item-section>
              </q-item>

              <q-item
                clickable
                v-ripple
                to="/nuevo-anuncio"
                active-class="bg-blue-1 text-primary text-weight-bold"
                @click="mobileNavDrawerOpen = false"
              >
                <q-item-section avatar>
                  <q-icon name="add_circle_outline" />
                </q-item-section>
                <q-item-section class="text-left">Nuevo Anuncio</q-item-section>
              </q-item>

              <q-item clickable v-ripple @click="abrirCarritoDesdeMenuMovil">
                <q-item-section avatar>
                  <q-icon name="shopping_cart" />
                </q-item-section>
                <q-item-section class="text-left">Carrito</q-item-section>
                <q-item-section v-if="totalArticulos > 0" side>
                  <q-badge color="red-6" rounded :label="totalArticulos" />
                </q-item-section>
              </q-item>

              <q-item
                clickable
                v-ripple
                to="/estadisticas"
                active-class="bg-blue-1 text-primary text-weight-bold"
                @click="mobileNavDrawerOpen = false"
              >
                <q-item-section avatar>
                  <q-icon name="bar_chart" />
                </q-item-section>
                <q-item-section class="text-left">Estadísticas</q-item-section>
              </q-item>
            </q-list>

            <!-- FOOTER MÓVIL ANCLADO ABAJO DEL TODO -->
            <div class="q-mt-auto q-pa-md bg-grey-3 border-top text-center">
              <div class="text-caption text-weight-bold text-primary">
                Prestige-Mobile • Proyecto Final
              </div>
              <div class="text-caption text-grey-8" style="font-size: 11px">
                Fundamentos de Programación en Internet
              </div>

              <q-separator class="q-my-xs" />

              <div class="text-caption text-weight-bold text-grey-9" style="font-size: 11.5px">
                Héctor Francisco Ramírez Salazar
              </div>
              <div class="text-caption text-grey-8" style="font-size: 11px">
                Ing. en Sistemas Informáticos • Carnet: <strong>RS23015</strong>
              </div>
              <div class="text-caption text-grey-7" style="font-size: 11px">
                <q-icon name="place" size="13px" color="primary" />
                Santa Ana, El Salvador, Centroamérica
              </div>
              <div class="q-mt-xs">
                <a
                  href="mailto:rs23015@ues.edu.sv"
                  class="text-caption text-primary text-weight-medium"
                  style="text-decoration: none; font-size: 11px"
                >
                  <q-icon name="email" size="13px" class="q-mr-xs" />rs23015@ues.edu.sv
                </a>
              </div>

              <!-- Códigos QR de Redes Sociales (clicable o escaneable) -->
              <div class="row justify-center q-gutter-md q-mt-sm">
                <a
                  href="https://www.instagram.com/hector_salazar021?utm_source=qr&jplx=MTA0ejlhN3R4aGJ5Ng=="
                  target="_blank"
                  rel="noopener"
                  class="column items-center text-grey-9"
                  style="text-decoration: none"
                >
                  <q-img
                    :src="qrInstagram"
                    width="68px"
                    height="68px"
                    class="rounded-borders bg-white q-pa-xs shadow-1"
                  />
                  <span class="text-caption text-weight-medium q-mt-xs" style="font-size: 10.5px">
                    Instagram
                  </span>
                </a>

                <a
                  href="https://www.facebook.com/share/1HHCcGKAdA/"
                  target="_blank"
                  rel="noopener"
                  class="column items-center text-grey-9"
                  style="text-decoration: none"
                >
                  <q-img
                    :src="qrFacebook"
                    width="68px"
                    height="68px"
                    class="rounded-borders bg-white q-pa-xs shadow-1"
                  />
                  <span class="text-caption text-weight-medium q-mt-xs" style="font-size: 10.5px">
                    Facebook
                  </span>
                </a>
              </div>
            </div>
          </div>
        </q-scroll-area>
      </div>
    </q-drawer>

    <!-- Contenido de las páginas -->
    <q-page-container>
      <router-view />
    </q-page-container>
    <!-- FOOTER VERSIÓN PC (Estilo Oscuro Profesional) -->
    <q-footer bordered class="bg-blue-grey-10 text-grey-2 gt-xs">
      <div class="row items-center justify-between q-px-lg q-py-xs no-wrap">
        <!-- Columna 1: Proyecto y Materia -->
        <div class="column" style="max-width: 300px">
          <div class="row items-center no-wrap">
            <q-icon name="smartphone" color="orange-5" size="20px" class="q-mr-xs" />
            <span class="text-subtitle2 text-weight-bold text-orange-5">Prestige-Mobile</span>
          </div>
          <span class="text-caption text-grey-4" style="line-height: 1.25">
            Trabajo Final • Fundamentos de Programación en Internet
          </span>
        </div>

        <!-- Columna 2: Datos del Estudiante, Ubicación y Correo -->
        <div class="column items-center text-center">
          <div class="text-caption text-weight-bold text-white">
            Héctor Francisco Ramírez Salazar
            <q-badge color="orange-6" text-color="white" label="Carnet: RS23015" class="q-ml-xs" />
          </div>
          <div class="text-caption text-grey-4">
            Ingeniería en Sistemas Informáticos • Santa Ana, El Salvador, Centroamérica
          </div>
          <a
            href="mailto:rs23015@ues.edu.sv"
            class="text-caption text-orange-4 text-weight-medium"
            style="text-decoration: none"
          >
            <q-icon name="mail" size="14px" class="q-mr-xs" />rs23015@ues.edu.sv
          </a>
        </div>

        <!-- Columna 3: Códigos QR escaneables desde el monitor + enlaces -->
        <div class="row items-center q-gutter-md no-wrap">
          <a
            href="https://www.instagram.com/hector_salazar021?utm_source=qr&jplx=MTA0ejlhN3R4aGJ5Ng=="
            target="_blank"
            rel="noopener"
            class="row items-center q-gutter-xs text-white"
            style="text-decoration: none"
          >
            <q-img
              :src="qrInstagram"
              width="52px"
              height="52px"
              class="rounded-borders shadow-2 bg-white q-pa-xs"
            />
            <div class="column">
              <span class="text-caption text-weight-bold">Instagram</span>
              <span class="text-caption text-grey-4" style="font-size: 10px">Escanear / Abrir</span>
            </div>
            <q-tooltip>Abrir Instagram (@hector_salazar021)</q-tooltip>
          </a>

          <a
            href="https://www.facebook.com/share/1HHCcGKAdA/"
            target="_blank"
            rel="noopener"
            class="row items-center q-gutter-xs text-white"
            style="text-decoration: none"
          >
            <q-img
              :src="qrFacebook"
              width="52px"
              height="52px"
              class="rounded-borders shadow-2 bg-white q-pa-xs"
            />
            <div class="column">
              <span class="text-caption text-weight-bold">Facebook</span>
              <span class="text-caption text-grey-4" style="font-size: 10px">Escanear / Abrir</span>
            </div>
            <q-tooltip>Abrir Facebook</q-tooltip>
          </a>
        </div>
      </div>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { ref, provide, computed, onMounted, onUnmounted, watch } from 'vue'
import { collection, onSnapshot } from 'firebase/firestore'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { db } from '../boot/firebase.js'
import qrFacebook from '../assets/qr/liveqrcode-1795763207107.png'
import qrInstagram from '../assets/qr/liveqrcode-1795763166733.png'

const router = useRouter()
const Nuevo = ref(false)
const SemiNuevo = ref(false)
const searchQuery = ref('')
const estadoSeleccionado = ref([])
const marcasSeleccionadas = ref([])
const sistemasSeleccionados = ref([])
const pantallasSeleccionadas = ref([])
const telefonos = ref([])
const cargandoTelefonos = ref(true)
const $q = useQuasar()
const rightDrawerOpen = ref(false)
const carrito = ref(JSON.parse(localStorage.getItem('prestige_carrito') || '[]'))
const mobileNavDrawerOpen = ref(false)
const leftDrawerOpen = ref(false)

provide('searchQuery', searchQuery)
provide('Nuevo', Nuevo)
provide('SemiNuevo', SemiNuevo)
provide('estadoSeleccionado', estadoSeleccionado)
provide('marcasSeleccionadas', marcasSeleccionadas)
provide('sistemasSeleccionados', sistemasSeleccionados)
provide('pantallasSeleccionadas', pantallasSeleccionadas)
provide('telefonos', telefonos)
provide('cargandoTelefonos', cargandoTelefonos)
provide('leftDrawerOpen', leftDrawerOpen)
provide('agregarAlCarrito', agregarAlCarrito)
provide('toggleLeftDrawer', toggleLeftDrawer)

let desuscribir = null

// contadores para la cantidad real de los telefonos de cada marca, que se actualizan solos
onMounted(() => {
  desuscribir = onSnapshot(
    collection(db, 'telefonos'),
    (snapshot) => {
      telefonos.value = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      cargandoTelefonos.value = false
    },
    (error) => {
      console.error('Error al escuchar teléfonos desde Firebase:', error)
      cargandoTelefonos.value = false
    },
  )
})

onUnmounted(() => {
  if (desuscribir) desuscribir()
})

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function ejecutarBusqueda() {
  if (router.currentRoute.value.path !== '/') {
    router.push('/')
  }
}

function contarPorCampo(campo, valor) {
  return telefonos.value.filter((tel) => tel[campo] === valor).length
}

const estadoLista = computed(() =>
  ['Nuevo', 'SemiNuevo', 'Usado', 'Refurbished'].map((nombre) => ({
    nombre,
    cantidad: contarPorCampo('estado', nombre),
  })),
)

const marcasLista = computed(() =>
  ['Samsung', 'Huawei', 'Nokia', 'iPhone', 'Xiaomi'].map((nombre) => ({
    nombre,
    cantidad: contarPorCampo('marca', nombre),
  })),
)

const sistemasLista = computed(() =>
  ['Android', 'Windows', 'iOS', 'HarmonyOS'].map((nombre) => ({
    nombre,
    cantidad: contarPorCampo('sistema', nombre),
  })),
)

const pantallasLista = [{ tamanio: '6.0' }, { tamanio: '5.5' }, { tamanio: '5' }]

watch(
  carrito,
  (nuevoValor) => {
    localStorage.setItem('prestige_carrito', JSON.stringify(nuevoValor))
  },
  { deep: true },
)

const totalArticulos = computed(() => carrito.value.reduce((suma, item) => suma + item.cantidad, 0))

const totalPrecio = computed(() =>
  carrito.value.reduce((suma, item) => suma + item.precio * item.cantidad, 0),
)

function agregarAlCarrito(tel, colorElegido = '') {
  const colorFinal =
    colorElegido ||
    (Array.isArray(tel.colores) && tel.colores.length > 0 ? tel.colores[0] : tel.color || '')

  // Clave única por modelo + color para diferenciar variantes en el carrito
  const clave = `${tel.id}_${colorFinal}`

  const imagenUrl =
    tel.couchId && Array.isArray(tel.imagenes) && tel.imagenes.length > 0
      ? `http://localhost:5984/fpi-imagenes/${tel.couchId}/${tel.imagenes[0]}`
      : tel.couchId && tel.nombreImagen
        ? `http://localhost:5984/fpi-imagenes/${tel.couchId}/${tel.nombreImagen}`
        : ''

  const existente = carrito.value.find((item) => item.clave === clave)

  if (existente) {
    existente.cantidad += 1
  } else {
    carrito.value.push({
      clave,
      id: tel.id,
      marca: tel.marca,
      modelo: tel.modelo,
      precio: Number(tel.precio) || 0,
      color: colorFinal,
      imagen: imagenUrl,
      cantidad: 1,
    })
  }

  $q.notify({
    type: 'positive',
    message: `${tel.marca} ${tel.modelo}${colorFinal ? ` (${colorFinal})` : ''} agregado al carrito`,
    position: 'top',
    timeout: 1800,
  })
}

function cambiarCantidad(idx, delta) {
  const item = carrito.value[idx]
  if (!item) return
  item.cantidad += delta
  if (item.cantidad <= 0) {
    carrito.value.splice(idx, 1)
  }
}

function eliminarDelCarrito(idx) {
  carrito.value.splice(idx, 1)
}

function vaciarCarrito() {
  carrito.value = []
}

function finalizarCompra() {
  $q.notify({
    type: 'positive',
    icon: 'celebration',
    message: `¡Pedido confirmado por $${totalPrecio.value.toFixed(2)}!`,
    position: 'top',
  })
  carrito.value = []
  rightDrawerOpen.value = false
}

function abrirCarritoDesdeMenuMovil() {
  mobileNavDrawerOpen.value = false
  rightDrawerOpen.value = true
}
</script>
