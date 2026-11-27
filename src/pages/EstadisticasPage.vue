<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-primary">Estadísticas del Catálogo</div>
        <div class="text-caption text-grey-7">
          Métricas calculadas en tiempo real desde Firebase Firestore
        </div>
      </div>
      <q-btn
        flat
        color="primary"
        icon="refresh"
        label="Actualizar"
        :loading="cargando"
        @click="cargarDatos"
      />
    </div>

    <!-- Spinner de carga -->
    <div v-if="cargando" class="row justify-center q-my-xl">
      <q-spinner-dots color="primary" size="50px" />
    </div>

    <!-- Estado vacío -->
    <div v-else-if="telefonos.length === 0" class="text-center q-my-xl text-grey-7">
      <q-icon name="bar_chart" size="64px" color="grey-5" />
      <div class="text-h6 q-mt-sm">Aún no hay datos para analizar</div>
      <div class="text-caption q-mb-md">
        Publica al menos un teléfono para ver las estadísticas.
      </div>
      <q-btn color="primary" label="Publicar anuncio" to="/nuevo-anuncio" />
    </div>

    <template v-else>
      <!-- Tarjetas KPI principales -->
      <div class="row q-col-gutter-md q-mb-lg">
        <div class="col-12 col-sm-6 col-md-3">
          <q-card bordered flat class="q-pa-md" style="border-radius: 14px">
            <div class="row items-center justify-between">
              <div>
                <div class="text-caption text-grey-7 text-uppercase">Total Teléfonos</div>
                <div class="text-h4 text-weight-bold text-primary q-mt-xs">
                  {{ telefonos.length }}
                </div>
              </div>
              <q-avatar color="blue-1" text-color="primary" icon="smartphone" size="48px" />
            </div>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card bordered flat class="q-pa-md" style="border-radius: 14px">
            <div class="row items-center justify-between">
              <div>
                <div class="text-caption text-grey-7 text-uppercase">Valor Inventario</div>
                <div class="text-h4 text-weight-bold text-green-8 q-mt-xs">
                  ${{
                    valorTotal.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  }}
                </div>
              </div>
              <q-avatar color="green-1" text-color="green-8" icon="attach_money" size="48px" />
            </div>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card bordered flat class="q-pa-md" style="border-radius: 14px">
            <div class="row items-center justify-between">
              <div>
                <div class="text-caption text-grey-7 text-uppercase">Precio Promedio</div>
                <div class="text-h4 text-weight-bold text-amber-9 q-mt-xs">
                  ${{ precioPromedio.toFixed(2) }}
                </div>
              </div>
              <q-avatar color="amber-1" text-color="amber-9" icon="trending_up" size="48px" />
            </div>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card bordered flat class="q-pa-md" style="border-radius: 14px">
            <div class="row items-center justify-between">
              <div>
                <div class="text-caption text-grey-7 text-uppercase">Marca Líder</div>
                <div class="text-h4 text-weight-bold text-purple-8 q-mt-xs">
                  {{ marcaLider }}
                </div>
              </div>
              <q-avatar
                color="purple-1"
                text-color="purple-8"
                icon="workspace_premium"
                size="48px"
              />
            </div>
          </q-card>
        </div>
      </div>

      <!-- Gráficos de distribución (Barras horizontales y circulares) -->
      <div class="row q-col-gutter-md q-mb-lg">
        <!-- Gráfico por Marca -->
        <div class="col-12 col-md-6">
          <q-card bordered flat class="full-height" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 text-weight-bold">
              Distribución por Marca
            </q-card-section>
            <q-separator />
            <q-card-section class="q-gutter-md">
              <div v-for="item in estadisticasPorMarca" :key="item.nombre">
                <div class="row justify-between text-body2 q-mb-xs">
                  <span class="text-weight-medium">{{ item.nombre }}</span>
                  <span class="text-grey-8">
                    {{ item.cantidad }} uds ({{ item.porcentaje.toFixed(0) }}%)
                  </span>
                </div>
                <q-linear-progress
                  :value="item.porcentaje / 100"
                  size="14px"
                  rounded
                  color="primary"
                  track-color="grey-3"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Gráfico por Sistema Operativo -->
        <div class="col-12 col-md-6">
          <q-card bordered flat class="full-height" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 text-weight-bold">
              Cuota por Sistema Operativo
            </q-card-section>
            <q-separator />
            <q-card-section class="row justify-around items-center q-py-lg">
              <div
                v-for="item in estadisticasPorSistema"
                :key="item.nombre"
                class="column items-center q-pa-sm"
              >
                <q-circular-progress
                  show-value
                  font-size="16px"
                  :value="item.porcentaje"
                  size="100px"
                  :thickness="0.22"
                  :color="item.color"
                  track-color="grey-3"
                  class="text-weight-bold q-mb-sm"
                >
                  {{ item.porcentaje.toFixed(0) }}%
                </q-circular-progress>
                <div class="text-subtitle2 text-weight-bold">{{ item.nombre }}</div>
                <div class="text-caption text-grey-7">{{ item.cantidad }} equipos</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Distribución por Estado + Top 5 más costosos -->
      <div class="row q-col-gutter-md">
        <!-- Por Estado -->
        <div class="col-12 col-md-5">
          <q-card bordered flat class="full-height" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 text-weight-bold">
              Inventario por Estado
            </q-card-section>
            <q-separator />
            <q-card-section class="q-gutter-md">
              <div v-for="item in estadisticasPorEstado" :key="item.nombre">
                <div class="row justify-between text-body2 q-mb-xs">
                  <span class="text-weight-medium">{{ item.nombre }}</span>
                  <span class="text-grey-8">
                    {{ item.cantidad }} ({{ item.porcentaje.toFixed(0) }}%)
                  </span>
                </div>
                <q-linear-progress
                  :value="item.porcentaje / 100"
                  size="14px"
                  rounded
                  color="secondary"
                  track-color="grey-3"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Tabla Top 5 Teléfonos de Mayor Valor -->
        <div class="col-12 col-md-7">
          <q-card bordered flat class="full-height" style="border-radius: 14px">
            <q-card-section class="bg-grey-2 text-weight-bold">
              Top 5 Modelos de Mayor Precio
            </q-card-section>
            <q-separator />
            <q-table flat :rows="topCaros" :columns="columnasTop" row-key="id" hide-bottom dense>
              <template #body-cell-precio="props">
                <q-td :props="props" class="text-weight-bold text-green-8">
                  ${{ Number(props.row.precio).toFixed(2) }}
                </q-td>
              </template>
            </q-table>
          </q-card>
        </div>
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../boot/firebase.js'

const telefonos = ref([])
const cargando = ref(true)

async function cargarDatos() {
  cargando.value = true
  try {
    const querySnapshot = await getDocs(collection(db, 'telefonos'))
    telefonos.value = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error('Error al cargar estadísticas desde Firebase:', error)
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  cargarDatos()
})

// KPIs calculados
const valorTotal = computed(() =>
  telefonos.value.reduce((acc, tel) => acc + (Number(tel.precio) || 0), 0),
)

const precioPromedio = computed(() =>
  telefonos.value.length ? valorTotal.value / telefonos.value.length : 0,
)

// Helper para agrupar por cualquier campo
function agruparPorCampo(campo) {
  const total = telefonos.value.length
  const conteo = {}

  telefonos.value.forEach((tel) => {
    const clave = tel[campo] || 'Sin especificar'
    conteo[clave] = (conteo[clave] || 0) + 1
  })

  return Object.entries(conteo)
    .map(([nombre, cantidad]) => ({
      nombre,
      cantidad,
      porcentaje: total ? (cantidad / total) * 100 : 0,
    }))
    .sort((a, b) => b.cantidad - a.cantidad)
}

const estadisticasPorMarca = computed(() => agruparPorCampo('marca'))

const marcaLider = computed(() =>
  estadisticasPorMarca.value.length ? estadisticasPorMarca.value[0].nombre : 'N/A',
)

const coloresSistema = {
  Android: 'green-7',
  iOS: 'blue-8',
  Windows: 'cyan-7',
}

const estadisticasPorSistema = computed(() =>
  agruparPorCampo('sistema').map((item) => ({
    ...item,
    color: coloresSistema[item.nombre] || 'primary',
  })),
)

const estadisticasPorEstado = computed(() => agruparPorCampo('estado'))

// Top 5 más caros
const topCaros = computed(() =>
  [...telefonos.value]
    .sort((a, b) => (Number(b.precio) || 0) - (Number(a.precio) || 0))
    .slice(0, 5),
)

const columnasTop = [
  { name: 'marca', label: 'Marca', field: 'marca', align: 'left' },
  { name: 'modelo', label: 'Modelo', field: 'modelo', align: 'left' },
  { name: 'estado', label: 'Estado', field: 'estado', align: 'center' },
  { name: 'precio', label: 'Precio', field: 'precio', align: 'right' },
]
</script>
