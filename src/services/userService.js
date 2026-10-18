import { collection, getDocs } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, functions } from '@/firebase/init'

// getting every user (any logged in user can read users, according to the rules)
export const getAllUsers = async () => {
  const snapshot = await getDocs(collection(db, 'users'))
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

// asking the cloud function to change a user's role
const setRoleCallable = httpsCallable(functions, 'setUserRole')

export const setUserRole = async (uid, role) => {
  await setRoleCallable({ uid, role })
}

export const sendBulkEmail = httpsCallable(functions, 'sendBulkEmail')