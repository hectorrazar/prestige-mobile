<template>
  <q-page class="q-pa-md q-pa-lg-xl bg-grey-1">
    <div class="q-mx-auto" style="max-width: 1100px">
      <!-- Encabezado de la página -->
      <div class="row items-center justify-between q-mb-lg">
        <div>
          <div class="text-h5 text-weight-bold text-primary">
            {{ editandoId ? 'Editar Anuncio Publicado' : 'Publicar Nuevo Anuncio' }}
          </div>
          <div class="text-caption text-grey-7">
            {{
              editandoId
                ? 'Modifica las especificaciones, el precio o las fotografías del anuncio seleccionado'
                : 'Completar especificaciones del equipo y subir una o varias fotografías'
            }}
          </div>
        </div>
        <div class="row q-gutter-sm">
          <q-btn
            v-if="editandoId"
            outline
            color="negative"
            icon="close"
            label="Cancelar edición"
            @click="cancelarEdicion"
          />
          <q-btn flat color="grey-8" icon="arrow_back" label="Volver al catálogo" to="/" />
        </div>
      </div>

      <!-- Banner informativo cuando se está editando -->
      <q-banner v-if="editandoId" rounded class="bg-blue-1 text-primary q-mb-md border-primary">
        <template #avatar>
          <q-icon name="edit_note" color="primary" size="28px" />
        </template>
        Estás editando el anuncio de
        <strong>{{ formulario.marca }} {{ formulario.modelo }}</strong
        >. Al guardar, los cambios se reflejarán al instante en el catálogo.
        <template #action>
          <q-btn flat color="primary" label="Nuevo anuncio" @click="cancelarEdicion" />
        </template>
      </q-banner>

      <div class="row q-col-gutter-lg">
        <!-- COLUMNA IZQUIERDA: Formulario -->
        <div class="col-12 col-md-7">
          <q-card bordered flat style="border-radius: 16px">
            <q-form ref="formRef" @submit.prevent="guardarAnuncio">
              <!-- Sección 1: Información principal -->
              <q-card-section>
                <div class="text-subtitle1 text-weight-bold text-grey-9 q-mb-md row items-center">
                  <q-icon name="smartphone" color="primary" size="22px" class="q-mr-sm" />
                  Información Principal
                </div>

                <div class="row q-col-gutter-md">
                  <div class="col-12 col-sm-6">
                    <q-select
                      v-model="formulario.marca"
                      :options="['Samsung', 'Huawei', 'Nokia', 'iPhone', 'Xiaomi']"
                      label="Marca *"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => !!val || 'Selecciona una marca']"
                    />
                  </div>

                  <div class="col-12 col-sm-6">
                    <q-input
                      v-model="formulario.modelo"
                      label="Modelo (ej. Galaxy S24 Ultra) *"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => !!val || 'Ingresa el modelo']"
                    />
                  </div>

                  <div class="col-12 col-sm-6">
                    <q-input
                      v-model.number="formulario.precio"
                      type="number"
                      step="0.01"
                      prefix="$"
                      label="Precio *"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => val > 0 || 'Ingresa un precio válido']"
                    />
                  </div>
                </div>
              </q-card-section>

              <q-separator />

              <!-- Sección 2: Especificaciones Técnicas -->
              <q-card-section>
                <div class="text-subtitle1 text-weight-bold text-grey-9 q-mb-md row items-center">
                  <q-icon name="memory" color="primary" size="22px" class="q-mr-sm" />
                  Especificaciones y Estado
                </div>

                <div class="row q-col-gutter-md">
                  <div class="col-12 col-sm-4">
                    <q-select
                      v-model="formulario.estado"
                      :options="['Nuevo', 'SemiNuevo', 'Usado', 'Refurbished']"
                      label="Estado *"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => !!val || 'Requerido']"
                    />
                  </div>

                  <div class="col-12 col-sm-4">
                    <q-select
                      v-model="formulario.sistema"
                      :options="['Android', 'iOS', 'Windows', 'HarmonyOS']"
                      label="Sistema *"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => !!val || 'Requerido']"
                    />
                  </div>

                  <div class="col-12 col-sm-4">
                    <q-select
                      v-model="formulario.pantalla"
                      :options="['6.0', '5.5', '5']"
                      label="Pantalla *"
                      suffix='"'
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => !!val || 'Requerido']"
                    />
                  </div>

                  <div class="col-12 col-sm-4">
                    <q-select
                      v-model="formulario.almacenamiento"
                      :options="['64 GB', '128 GB', '256 GB', '512 GB', '1 TB']"
                      label="Almacenamiento"
                      outlined
                      dense
                    />
                  </div>

                  <div class="col-12 col-sm-4">
                    <q-select
                      v-model="formulario.ram"
                      :options="['4 GB', '6 GB', '8 GB', '12 GB', '16 GB']"
                      label="Memoria RAM"
                      outlined
                      dense
                    />
                  </div>

                  <div class="col-12">
                    <div class="text-caption text-grey-7 q-mb-xs">
                      Colores disponibles:
                      <span class="text-weight-bold text-grey-9">
                        {{
                          formulario.colores.length > 0
                            ? formulario.colores.join(', ')
                            : 'Sin seleccionar'
                        }}
                      </span>
                    </div>

                    <div class="row q-gutter-sm items-center">
                      <q-btn
                        v-for="item in ColoresDips"
                        :key="item.nombre"
                        round
                        size="sm"
                        :icon="formulario.colores.includes(item.nombre) ? 'check' : undefined"
                        :text-color="
                          ['Blanco', 'Plata', 'Celeste', 'Dorado'].includes(item.nombre)
                            ? 'grey-9'
                            : 'white'
                        "
                        :style="{
                          backgroundColor: item.hex,
                          border: formulario.colores.includes(item.nombre)
                            ? '3px solid #1976D2'
                            : '1px solid #bdbdbd',
                        }"
                        @click="toggleColor(item.nombre)"
                      >
                        <q-tooltip>{{ item.nombre }}</q-tooltip>
                      </q-btn>

                      <q-btn
                        v-if="formulario.colores.length > 0"
                        flat
                        dense
                        size="xs"
                        color="grey-7"
                        icon="close"
                        label="Limpiar"
                        @click="formulario.colores = []"
                      />
                    </div>
                  </div>
                </div>
              </q-card-section>

              <q-separator />

              <q-separator />

              <!-- Sección 2.5: Datos del Vendedor -->
              <q-card-section>
                <div class="text-subtitle1 text-weight-bold text-grey-9 q-mb-md row items-center">
                  <q-icon name="person" color="primary" size="22px" class="q-mr-sm" />
                  Datos del Vendedor
                </div>

                <div class="row q-col-gutter-md">
                  <div class="col-12 col-sm-4">
                    <q-input
                      v-model="formulario.vendedorNombre"
                      label="Nombre *"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => !!val?.trim() || 'Ingresa el nombre']"
                    />
                  </div>

                  <div class="col-12 col-sm-4">
                    <q-input
                      v-model="formulario.vendedorApellido"
                      label="Apellido *"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[(val) => !!val?.trim() || 'Ingresa el apellido']"
                    />
                  </div>

                  <div class="col-12 col-sm-4">
                    <q-input
                      v-model="formulario.vendedorTelefono"
                      type="tel"
                      label="Teléfono *"
                      mask="####-####"
                      placeholder="7777-8888"
                      outlined
                      dense
                      lazy-rules="ondemand"
                      :rules="[
                        (val) => !!val?.trim() || 'Ingresa el teléfono',
                        (val) =>
                          /^\d{4}-\d{4}$/.test(val) || 'Debe tener 8 dígitos (ej. 7777-8888)',
                      ]"
                    >
                      <template #prepend>
                        <q-icon name="phone" size="18px" />
                      </template>
                    </q-input>
                  </div>
                </div>
              </q-card-section>

              <!-- Sección 3: Descripción y Múltiples Fotografías -->
              <q-card-section class="q-gutter-md">
                <div class="text-subtitle1 text-weight-bold text-grey-9 row items-center">
                  <q-icon name="collections" color="primary" size="22px" class="q-mr-sm" />
                  Descripción y Galería de Fotos
                </div>

                <q-input
                  v-model="formulario.descripcion"
                  type="textarea"
                  rows="3"
                  counter
                  maxlength="800"
                  label="Descripción del equipo"
                  hint="Incluir detalles sobre batería, accesorios incluidos, garantía o estética"
                  outlined
                />

                <!-- Galería actual guardada en CouchDB (solo visible al editar si ya tiene fotos) -->
                <div v-if="editandoId && imagenesExistentes.length > 0">
                  <div class="text-caption text-weight-bold text-grey-8 q-mb-xs">
                    Fotografías actuales guardadas ({{ imagenesExistentes.length }}):
                  </div>
                  <div class="row q-col-gutter-sm">
                    <div
                      v-for="(nombreImg, idx) in imagenesExistentes"
                      :key="nombreImg"
                      class="col-4 col-sm-3"
                    >
                      <div class="relative-position border-thumb bg-white">
                        <q-img
                          :src="obtenerUrlCouch(editandoCouchId, nombreImg)"
                          :ratio="1"
                          fit="contain"
                          class="rounded-borders"
                        />
                        <q-badge
                          v-if="idx === 0"
                          color="primary"
                          label="Portada"
                          class="absolute-bottom-left q-ma-xs"
                        />
                        <q-btn
                          v-if="imagenesExistentes.length + archivosImagenes.length > 1"
                          round
                          dense
                          size="xs"
                          color="negative"
                          icon="delete"
                          class="absolute-top-right q-ma-xs"
                          @click="marcarEliminarImagenExistente(idx)"
                        >
                          <q-tooltip>Quitar foto existente</q-tooltip>
                        </q-btn>
                      </div>
                    </div>
                  </div>
                </div>

                <q-file
                  v-model="archivosImagenes"
                  :label="
                    editandoId
                      ? 'Agregar fotografías adicionales (opcional)'
                      : 'Agregar fotografías del teléfono (opcional)'
                  "
                  outlined
                  multiple
                  append
                  use-chips
                  accept="image/*"
                  @update:model-value="actualizarVistasPrevias"
                >
                  <template #prepend>
                    <q-icon name="add_a_photo" color="primary" />
                  </template>
                </q-file>

                <!-- Miniaturas nuevas seleccionadas con botón para quitar -->
                <div v-if="vistasPrevias.length > 0" class="row q-col-gutter-sm">
                  <div v-for="(url, index) in vistasPrevias" :key="url" class="col-4 col-sm-3">
                    <div class="relative-position border-thumb">
                      <q-img :src="url" :ratio="1" fit="cover" class="rounded-borders" />
                      <q-badge
                        v-if="index === 0 && imagenesExistentes.length === 0"
                        color="primary"
                        label="Portada"
                        class="absolute-bottom-left q-ma-xs"
                      />
                      <q-badge
                        v-else
                        color="teal-7"
                        label="Nueva"
                        class="absolute-bottom-left q-ma-xs"
                      />
                      <q-btn
                        round
                        dense
                        size="xs"
                        color="negative"
                        icon="close"
                        class="absolute-top-right q-ma-xs"
                        @click="quitarImagen(index)"
                      />
                    </div>
                  </div>
                </div>
              </q-card-section>

              <q-separator />

              <!-- Botones de acción -->
              <q-card-actions align="right" class="q-pa-md bg-grey-2">
                <q-btn
                  v-if="editandoId"
                  flat
                  label="Cancelar edición"
                  color="grey-8"
                  @click="cancelarEdicion"
                />
                <q-btn v-else flat label="Cancelar" color="grey-8" to="/" />

                <q-btn
                  type="submit"
                  :label="editandoId ? 'Guardar Cambios' : 'Publicar Anuncio'"
                  :color="editandoId ? 'teal-7' : 'primary'"
                  :icon="editandoId ? 'save' : 'cloud_upload'"
                  unelevated
                  class="q-px-md"
                  :loading="guardando"
                />
              </q-card-actions>
            </q-form>
          </q-card>
        </div>

        <!-- COLUMNA DERECHA: Vista previa + Lista de anuncios publicados para editar -->
        <div class="col-12 col-md-5">
          <div class="sticky-preview q-gutter-y-lg">
            <div>
              <div class="text-overline text-grey-7 q-mb-xs">
                VISTA PREVIA DEL ANUNCIO ({{ todasLasVistasPrevias.length }} foto{{
                  todasLasVistasPrevias.length === 1 ? '' : 's'
                }})
              </div>

              <q-card
                bordered
                class="column overflow-hidden"
                style="border-radius: 16px; width: 100%"
              >
                <q-carousel
                  v-if="todasLasVistasPrevias.length > 0"
                  v-model="slidePreview"
                  animated
                  arrows
                  navigation
                  infinite
                  height="230px"
                  class="bg-grey-2"
                >
                  <q-carousel-slide
                    v-for="(url, idx) in todasLasVistasPrevias"
                    :key="idx"
                    :name="idx"
                    class="q-pa-sm flex flex-center"
                  >
                    <q-img :src="url" fit="contain" style="max-width: 100%; max-height: 100%" />
                  </q-carousel-slide>
                </q-carousel>

                <div
                  v-else
                  style="height: 230px"
                  class="flex flex-center column bg-grey-3 text-grey-6"
                >
                  <q-icon name="photo_library" size="48px" />
                  <div class="text-caption q-mt-xs">Sube una o más imágenes para previsualizar</div>
                </div>

                <q-card-section>
                  <div class="row items-center justify-between q-mb-xs">
                    <q-badge color="primary" :label="formulario.marca || 'Marca'" />
                    <div class="q-gutter-xs">
                      <q-badge v-if="formulario.estado === 'Refurbished'" outline color="teal-7">
                        <q-icon name="eco" size="14px" class="q-mr-xs" />
                        Refurbished
                      </q-badge>
                      <q-badge v-else outline color="secondary" :label="formulario.estado" />
                    </div>
                  </div>

                  <div class="text-h6 text-weight-bold ellipsis">
                    {{ formulario.modelo || 'Nombre del modelo' }}
                  </div>

                  <div class="text-subtitle1 text-green-8 text-weight-bold q-mt-xs">
                    ${{ formulario.precio ? Number(formulario.precio).toFixed(2) : '0.00' }}
                  </div>

                  <div
                    v-if="
                      formulario.vendedorNombre ||
                      formulario.vendedorApellido ||
                      formulario.vendedorTelefono
                    "
                    class="row items-center q-gutter-xs text-caption text-grey-7 q-mt-sm"
                  >
                    <q-icon name="person" size="16px" color="primary" />
                    <span>
                      {{ formulario.vendedorNombre }} {{ formulario.vendedorApellido }}
                      <template v-if="formulario.vendedorTelefono">
                        • {{ formulario.vendedorTelefono }}</template
                      >
                    </span>
                  </div>

                  <div class="text-caption text-grey-7 q-mt-sm">
                    {{ formulario.sistema }} • {{ formulario.pantalla }}" •
                    {{ formulario.almacenamiento }} / {{ formulario.ram }}
                  </div>

                  <div
                    v-if="formulario.colores.length > 0"
                    class="row items-center q-gutter-xs q-mt-xs"
                  >
                    <span class="text-caption text-grey-7">Colores:</span>
                    <span
                      v-for="col in formulario.colores"
                      :key="col"
                      class="color-dot"
                      :style="{ backgroundColor: obtenerColor(col) }"
                      :title="col"
                    />
                  </div>

                  <p
                    v-if="formulario.descripcion"
                    class="text-body2 text-grey-8 q-mt-sm q-mb-none"
                    style="white-space: pre-line"
                  >
                    {{ formulario.descripcion }}
                  </p>
                </q-card-section>
              </q-card>
            </div>

            <!-- Bloque 2: Gestor de Anuncios Publicados (Editar / Eliminar) -->
            <q-card bordered flat style="border-radius: 16px">
              <q-card-section class="bg-grey-2 q-py-sm">
                <div class="row items-center justify-between">
                  <div class="text-subtitle2 text-weight-bold text-grey-9 row items-center">
                    <q-icon name="inventory_2" color="primary" size="20px" class="q-mr-xs" />
                    Anuncios Publicados ({{ telefonosFiltradosLista.length }})
                  </div>
                </div>

                <q-input
                  v-model="filtroAnuncios"
                  dense
                  outlined
                  bg-color="white"
                  placeholder="Filtrar por marca o modelo..."
                  class="q-mt-sm"
                >
                  <template #prepend>
                    <q-icon name="search" size="18px" />
                  </template>
                  <template v-if="filtroAnuncios" #append>
                    <q-icon
                      name="close"
                      size="18px"
                      class="cursor-pointer"
                      @click="filtroAnuncios = ''"
                    />
                  </template>
                </q-input>
              </q-card-section>

              <q-separator />

              <q-scroll-area style="height: 310px">
                <div
                  v-if="telefonosFiltradosLista.length === 0"
                  class="text-center q-pa-lg text-grey-6"
                >
                  <q-icon name="smartphone" size="36px" color="grey-4" />
                  <div class="text-caption q-mt-xs">No hay anuncios que coincidan</div>
                </div>

                <q-list v-else separator>
                  <q-item
                    v-for="tel in telefonosFiltradosLista"
                    :key="tel.id"
                    :active="editandoId === tel.id"
                    active-class="bg-blue-1"
                    class="q-py-sm"
                  >
                    <q-item-section avatar>
                      <q-avatar rounded size="46px" class="bg-grey-2">
                        <img
                          v-if="obtenerPortadaTel(tel)"
                          :src="obtenerPortadaTel(tel)"
                          style="object-fit: contain; padding: 3px"
                        />
                        <q-icon v-else name="smartphone" color="grey-6" />
                      </q-avatar>
                    </q-item-section>

                    <q-item-section>
                      <q-item-label class="text-weight-bold ellipsis">
                        {{ tel.marca }} {{ tel.modelo }}
                      </q-item-label>
                      <q-item-label caption>
                        <span class="text-green-8 text-weight-bold">
                          ${{ Number(tel.precio || 0).toFixed(2) }}
                        </span>
                        • {{ tel.estado }}
                      </q-item-label>
                    </q-item-section>

                    <q-item-section side>
                      <div class="row items-center no-wrap q-gutter-xs">
                        <q-btn
                          flat
                          round
                          dense
                          size="sm"
                          color="primary"
                          icon="edit"
                          @click="cargarParaEditar(tel)"
                        >
                          <q-tooltip>Editar anuncio</q-tooltip>
                        </q-btn>

                        <q-btn
                          flat
                          round
                          dense
                          size="sm"
                          color="negative"
                          icon="delete_outline"
                          @click="confirmarEliminarAnuncio(tel)"
                        >
                          <q-tooltip>Eliminar anuncio</q-tooltip>
                        </q-btn>
                      </div>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-scroll-area>
            </q-card>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, inject, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { collection, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../boot/firebase.js'
import { api } from '../boot/axios.js'
import { ColoresDips, obtenerColor } from '../utils/ColoresCel.js'

const $q = useQuasar()
const router = useRouter()

// Lista en tiempo real provista desde MainLayout.vue
const telefonos = inject('telefonos', ref([]))
const guardando = ref(false)
const formRef = ref(null)
const archivosImagenes = ref([])
const vistasPrevias = ref([])
const slidePreview = ref(0)
const editandoId = ref(null)
const editandoCouchId = ref(null)
const imagenesExistentes = ref([])
const imagenesAEliminar = ref([])
const filtroAnuncios = ref('')

const formulario = ref({
  marca: '',
  modelo: '',
  precio: null,
  estado: 'Nuevo',
  sistema: 'Android',
  pantalla: '6.0',
  almacenamiento: '128 GB',
  ram: '8 GB',
  colores: [],
  descripcion: '',
  vendedorNombre: '',
  vendedorApellido: '',
  vendedorTelefono: '',
})

// Combina fotos ya guardadas en CouchDB + nuevas seleccionadas para la vista previa
const todasLasVistasPrevias = computed(() => {
  const urlsGuardadas = editandoCouchId.value
    ? imagenesExistentes.value.map((nombre) => obtenerUrlCouch(editandoCouchId.value, nombre))
    : []
  return [...urlsGuardadas, ...vistasPrevias.value]
})

const telefonosFiltradosLista = computed(() => {
  const q = filtroAnuncios.value.trim().toLowerCase()
  if (!q) return telefonos.value
  return telefonos.value.filter(
    (tel) =>
      (tel.marca || '').toLowerCase().includes(q) || (tel.modelo || '').toLowerCase().includes(q),
  )
})

function obtenerUrlCouch(couchId, nombreArchivo) {
  return `http://localhost:5984/fpi-imagenes/${couchId}/${nombreArchivo}`
}

function obtenerPortadaTel(tel) {
  if (tel.couchId && Array.isArray(tel.imagenes) && tel.imagenes.length > 0) {
    return obtenerUrlCouch(tel.couchId, tel.imagenes[0])
  }
  if (tel.couchId && tel.nombreImagen) {
    return obtenerUrlCouch(tel.couchId, tel.nombreImagen)
  }
  return ''
}

function toggleColor(nombreColor) {
  const idx = formulario.value.colores.indexOf(nombreColor)
  if (idx === -1) {
    formulario.value.colores.push(nombreColor)
  } else {
    formulario.value.colores.splice(idx, 1)
  }
}

function actualizarVistasPrevias(archivos) {
  vistasPrevias.value.forEach((url) => URL.revokeObjectURL(url))
  const lista = archivos || []
  vistasPrevias.value = lista.map((file) => URL.createObjectURL(file))
  if (slidePreview.value >= todasLasVistasPrevias.value.length) {
    slidePreview.value = 0
  }
}

function quitarImagen(index) {
  const copia = [...archivosImagenes.value]
  copia.splice(index, 1)
  archivosImagenes.value = copia
  actualizarVistasPrevias(copia)
}

function marcarEliminarImagenExistente(index) {
  const [eliminada] = imagenesExistentes.value.splice(index, 1)
  if (eliminada) {
    imagenesAEliminar.value.push(eliminada)
  }
  if (slidePreview.value >= todasLasVistasPrevias.value.length) {
    slidePreview.value = 0
  }
}

function cargarParaEditar(tel) {
  vistasPrevias.value.forEach((url) => URL.revokeObjectURL(url))
  vistasPrevias.value = []
  archivosImagenes.value = []
  imagenesAEliminar.value = []

  editandoId.value = tel.id
  editandoCouchId.value = tel.couchId || null

  imagenesExistentes.value =
    Array.isArray(tel.imagenes) && tel.imagenes.length > 0
      ? [...tel.imagenes]
      : tel.nombreImagen
        ? [tel.nombreImagen]
        : []

  formulario.value = {
    marca: tel.marca || '',
    modelo: tel.modelo || '',
    precio: Number(tel.precio) || null,
    estado: tel.estado || 'Nuevo',
    sistema: tel.sistema || 'Android',
    pantalla: tel.pantalla || '6.0',
    almacenamiento: tel.almacenamiento || '128 GB',
    ram: tel.ram || '8 GB',
    colores: Array.isArray(tel.colores) ? [...tel.colores] : tel.color ? [tel.color] : [],
    descripcion: tel.descripcion || '',
    vendedorNombre: tel.vendedorNombre || tel.vendedor?.nombre || '',
    vendedorApellido: tel.vendedorApellido || tel.vendedor?.apellido || '',
    vendedorTelefono: tel.vendedorTelefono || tel.vendedor?.telefono || '',
  }

  slidePreview.value = 0
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelarEdicion() {
  vistasPrevias.value.forEach((url) => URL.revokeObjectURL(url))
  vistasPrevias.value = []
  archivosImagenes.value = []
  imagenesExistentes.value = []
  imagenesAEliminar.value = []
  editandoId.value = null
  editandoCouchId.value = null
  slidePreview.value = 0

  formulario.value = {
    marca: '',
    modelo: '',
    precio: null,
    estado: 'Nuevo',
    sistema: 'Android',
    pantalla: '6.0',
    almacenamiento: '128 GB',
    ram: '8 GB',
    colores: [],
    descripcion: '',
    vendedorNombre: '',
    vendedorApellido: '',
    vendedorTelefono: '',
  }
  formRef.value?.resetValidation()
}

onUnmounted(() => {
  vistasPrevias.value.forEach((url) => URL.revokeObjectURL(url))
})

async function guardarAnuncio() {
  const tieneNuevas = archivosImagenes.value && archivosImagenes.value.length > 0

  const nuevoDocRef = doc(collection(db, 'telefonos'))
  const idCompartido = nuevoDocRef.id

  guardando.value = true

  try {
    // MODO EDICIÓN
    if (editandoId.value) {
      let couchId = editandoCouchId.value || editandoId.value
      let revActual = null
      const nuevasSubidas = []

      // Intentar sincronizar imágenes con CouchDB (si falla por estar en móvil/Netlify, continúa hacia Firebase)
      try {
        let existeEnCouch = false
        if (editandoCouchId.value) {
          try {
            const resGet = await api.get(`/fpi-imagenes/${editandoCouchId.value}`)
            revActual = resGet.data._rev
            existeEnCouch = true

            for (const nombreBorrar of imagenesAEliminar.value) {
              const resDel = await api.delete(
                `/fpi-imagenes/${editandoCouchId.value}/${nombreBorrar}?rev=${revActual}`,
              )
              revActual = resDel.data.rev
            }
          } catch (errGet) {
            if (errGet.response && errGet.response.status === 404) {
              couchId = editandoId.value
            } else {
              throw errGet
            }
          }
        }

        if (tieneNuevas) {
          if (!existeEnCouch) {
            const resDoc = await api.put(`/fpi-imagenes/${couchId}`, {
              modelo: formulario.value.modelo,
              fecha: new Date().toISOString(),
            })
            revActual = resDoc.data.rev
          }

          const marcaTiempo = Date.now()
          for (let i = 0; i < archivosImagenes.value.length; i++) {
            const archivo = archivosImagenes.value[i]
            const nombreLimpio = `${marcaTiempo}_${i}_${archivo.name.replace(/\s+/g, '_')}`

            const resAdjunto = await api.put(
              `/fpi-imagenes/${couchId}/${nombreLimpio}?rev=${revActual}`,
              archivo,
              { headers: { 'Content-Type': archivo.type } },
            )
            revActual = resAdjunto.data.rev
            nuevasSubidas.push(nombreLimpio)
          }
        }
      } catch (errCouch) {
        console.warn(
          'CouchDB no disponible al editar, se guardarán los datos en Firebase:',
          errCouch,
        )
      }

      const listaFinalImagenes = [...imagenesExistentes.value, ...nuevasSubidas]

      // Actualizar documento en Firebase Firestore (siempre se ejecuta)
      await updateDoc(doc(db, 'telefonos', editandoId.value), {
        marca: formulario.value.marca,
        modelo: formulario.value.modelo,
        precio: Number(formulario.value.precio),
        estado: formulario.value.estado,
        sistema: formulario.value.sistema,
        pantalla: formulario.value.pantalla,
        almacenamiento: formulario.value.almacenamiento,
        ram: formulario.value.ram,
        colores: formulario.value.colores,
        color: formulario.value.colores[0] || '',
        descripcion: formulario.value.descripcion.trim(),
        couchId: listaFinalImagenes.length > 0 ? couchId : '',
        nombreImagen: listaFinalImagenes[0] || '',
        imagenes: listaFinalImagenes,
        actualizadoEn: new Date().toISOString(),
        vendedorNombre: formulario.value.vendedorNombre.trim(),
        vendedorApellido: formulario.value.vendedorApellido.trim(),
        vendedorTelefono: formulario.value.vendedorTelefono.trim(),
      })

      $q.notify({
        type: 'positive',
        icon: 'check_circle',
        message: `¡Anuncio "${formulario.value.marca} ${formulario.value.modelo}" actualizado!`,
        position: 'top-right',
      })

      cancelarEdicion()
      return
    }

    // MODO CREACIÓN NUEVA
    const nombresGuardados = []
    let couchIdFinal = ''

    // Solo intenta crear en CouchDB si el usuario seleccionó al menos una foto
    if (tieneNuevas) {
      try {
        const resDoc = await api.put(`/fpi-imagenes/${idCompartido}`, {
          modelo: formulario.value.modelo,
          fecha: new Date().toISOString(),
        })
        let revActual = resDoc.data.rev

        for (let i = 0; i < archivosImagenes.value.length; i++) {
          const archivo = archivosImagenes.value[i]
          const nombreLimpio = `${i}_${archivo.name.replace(/\s+/g, '_')}`

          const resAdjunto = await api.put(
            `/fpi-imagenes/${idCompartido}/${nombreLimpio}?rev=${revActual}`,
            archivo,
            { headers: { 'Content-Type': archivo.type } },
          )
          revActual = resAdjunto.data.rev
          nombresGuardados.push(nombreLimpio)
        }
        couchIdFinal = idCompartido
      } catch (errCouch) {
        console.warn('CouchDB no disponible al crear, se publicará solo en Firebase:', errCouch)
      }
    }

    // Guardar documento en Firebase Firestore (siempre se ejecuta)
    await setDoc(nuevoDocRef, {
      marca: formulario.value.marca,
      modelo: formulario.value.modelo,
      precio: Number(formulario.value.precio),
      estado: formulario.value.estado,
      sistema: formulario.value.sistema,
      pantalla: formulario.value.pantalla,
      almacenamiento: formulario.value.almacenamiento,
      ram: formulario.value.ram,
      colores: formulario.value.colores,
      color: formulario.value.colores[0] || '',
      descripcion: formulario.value.descripcion.trim(),
      couchId: couchIdFinal,
      nombreImagen: nombresGuardados[0] || '',
      imagenes: nombresGuardados,
      vendedorNombre: formulario.value.vendedorNombre.trim(),
      vendedorApellido: formulario.value.vendedorApellido.trim(),
      vendedorTelefono: formulario.value.vendedorTelefono.trim(),
      creadoEn: new Date().toISOString(),
    })

    $q.notify({
      type: 'positive',
      message:
        nombresGuardados.length > 0
          ? `¡Teléfono publicado con ${nombresGuardados.length} foto(s)!`
          : '¡Teléfono publicado correctamente!',
      position: 'top-right',
    })

    router.push('/')
  } catch (error) {
    console.error('Error al guardar/editar el anuncio en Firebase:', error)
    $q.notify({
      type: 'negative',
      message: 'Error al guardar los datos en Firebase.',
      position: 'top-right',
    })
  } finally {
    guardando.value = false
  }
}

function confirmarEliminarAnuncio(tel) {
  $q.dialog({
    title: 'Eliminar anuncio',
    message: `¿Seguro que deseas eliminar "${tel.marca} ${tel.modelo}"? Se borrará tanto del catálogo como de CouchDB.`,
    cancel: {
      label: 'Cancelar',
      flat: true,
      color: 'grey-8',
    },
    ok: {
      label: 'Eliminar',
      color: 'negative',
      unelevated: true,
    },
    persistent: true,
  }).onOk(async () => {
    try {
      // 1. Eliminar documento e imágenes en CouchDB si existe couchId
      if (tel.couchId) {
        try {
          const resGet = await api.get(`/fpi-imagenes/${tel.couchId}`)
          await api.delete(`/fpi-imagenes/${tel.couchId}?rev=${resGet.data._rev}`)
        } catch (errCouch) {
          console.warn('No se encontró documento en CouchDB o ya fue borrado:', errCouch)
        }
      }

      // 2. Eliminar documento en Firebase Firestore
      await deleteDoc(doc(db, 'telefonos', tel.id))

      if (editandoId.value === tel.id) {
        cancelarEdicion()
      }

      $q.notify({
        type: 'positive',
        icon: 'delete',
        message: 'Anuncio eliminado correctamente',
        position: 'top-right',
      })
    } catch (error) {
      console.error('Error al eliminar anuncio:', error)
      $q.notify({
        type: 'negative',
        message: 'No se pudo eliminar el anuncio.',
        position: 'top-right',
      })
    }
  })
}
</script>

<style scoped>
.sticky-preview {
  position: sticky;
  top: 80px;
}
.border-thumb {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
}
.border-primary {
  border: 1px solid #1976d2;
}
.color-dot {
  display: inline-block;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1px solid #bdbdbd;
  vertical-align: middle;
}
</style>
