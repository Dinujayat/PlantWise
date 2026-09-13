import { ref, computed } from 'vue'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/firebase/init'

export const user = ref(null)
export const username = ref(null)
export const role = ref(null)

export const isLoggedIn = computed(() => user.value !== null)

let resolveReady
export const authReady = new Promise((resolve) => { resolveReady = resolve })

export const initAuth = () => {
  onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      user.value = firebaseUser
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid))
      if (snap.exists()) {
        username.value = snap.data().username
        role.value = snap.data().role
      }
    } else {
      user.value = null
      username.value = null
      role.value = null
    }
    resolveReady()
  })
}