import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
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
