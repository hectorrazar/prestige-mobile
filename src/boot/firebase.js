import { boot } from 'quasar/wrappers'
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyCaziO2zGUa1Fn3SzckkEpnoFbfzo2XkS8',
  authDomain: 'movil-app-c8ff4.firebaseapp.com',
  projectId: 'movil-app-c8ff4',
  storageBucket: 'movil-app-c8ff4.firebasestorage.app',
  messagingSenderId: '529303412899',
  appId: '1:529303412899:web:5f3c41590b7b68d4701f16',
  measurementId: 'G-KTVRK9P3PX',
}

const firebaseApp = initializeApp(firebaseConfig)
const db = getFirestore(firebaseApp)

export default boot(({ app }) => {
  app.config.globalProperties.$db = db
})

export { db }
