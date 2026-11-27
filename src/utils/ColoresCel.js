export const ColoresDips = [
  { nombre: 'Negro', hex: '#1c1c1e' },
  { nombre: 'Blanco', hex: '#f5f5f7' },
  { nombre: 'Gris / Titanio', hex: '#8e8e93' },
  { nombre: 'Plata', hex: '#d1d1d6' },
  { nombre: 'Azul', hex: '#0071e3' },
  { nombre: 'Celeste', hex: '#64d2ff' },
  { nombre: 'Verde', hex: '#34c759' },
  { nombre: 'Morado', hex: '#af52de' },
  { nombre: 'Rosa', hex: '#ff6482' },
  { nombre: 'Dorado', hex: '#e5c17b' },
  { nombre: 'Rojo', hex: '#ff3b30' },
]

export function obtenerColor(nombreColor) {
  if (!nombreColor) return null
  const encontrado = ColoresDips.find(
    (c) => c.nombre.toLowerCase() === nombreColor.trim().toLowerCase(),
  )
  return encontrado ? encontrado.hex : '#9e9e9e'
}
