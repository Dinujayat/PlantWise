import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/firebase/init'

export const register = async ({ email, password, username, suburb }) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  const uid = credential.user.uid

  await setDoc(doc(db, 'users', uid), {
    email,
    username,
    suburb,
    role: 'user',
    createdAt: new Date()
  })

  return credential.user
}

export const login = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return credential.user
}

export const logout =  () => signOut(auth)

export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  const result = await signInWithPopup(auth, provider)
  const user = result.user

  const userRef = doc(db, 'users', user.uid)
  const snapshot = await getDoc(userRef)

  if (!snapshot.exists()) { 
    await setDoc(userRef, { 
      email: user.email, 
      username: user.displayName || user.email.split('@')[0], 
      suburb: '', 
      role: 'user', // must be 'user' or the Firestore rules reject it 
      createdAt: new Date() 
    }) 
  } 
  return user 
}