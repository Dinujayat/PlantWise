import { ref, computed } from 'vue'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '@/firebase/init'

// Reactive references to hold the current user, username, and role
// basically whos logged in and what their role is,
// and these are being imported into the header, rating stars and router for access.
const user = ref(null)
const username = ref(null)
const role = ref(null)

// since isLoggedIn is a computed property, it will automatically update whenever the user ref changes.
const isLoggedIn = computed(() => user.value !== null)

// authReady is a promise that the router waits on before allowing the user to navigate to any page.
let resolveReady
const authReady = new Promise((resolve) => { resolveReady = resolve })

// Holds the function that stops listening to the current user's profile.
let stopProfileListener = null

const initAuth = () => {
  // Runs once on page load, and again every time someone logs in or out.
  onAuthStateChanged(auth, (firebaseUser) => {

    // If we were listening to a previous user's profile, stop.
    if (stopProfileListener) {
      stopProfileListener()
      stopProfileListener = null
    }

    // Nobody is logged in, clear everything.
    if (!firebaseUser) {
      user.value = null
      username.value = null
      role.value = null
      resolveReady()
      return
    }

    // Someone is logged in, listen to their profile in users/{uid}.
    // onSnapshot runs now, AND again whenever the document is created or changed.
    // (getDoc only read it once, so it missed profiles created right after login.)
    stopProfileListener = onSnapshot(
      doc(db, 'users', firebaseUser.uid),

      // Called with the latest version of the document
      (snap) => {
        const data = snap.exists() ? snap.data() : null
        user.value = firebaseUser
        username.value = data ? data.username : null
        role.value = data ? data.role : null
        resolveReady()
      },

      // Called if reading the document fails
      (error) => {
        // A permission error is expected for a moment during logout, so ignore it
        if (error.code !== 'permission-denied') {
          console.error('Could not load profile:', error)
        }
        username.value = null
        role.value = null
        resolveReady()
      }
    )
  })
}

export { user, username, role, isLoggedIn, authReady, initAuth }