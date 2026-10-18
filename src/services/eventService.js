import { doc, getDoc, collection, getDocs } from 'firebase/firestore'
import { db, functions } from '@/firebase/init'
import { httpsCallable } from 'firebase/functions'


// Get one event by its ID. Returns null if it doesn't exist.
export const getEvent = async (id) => {
  const snap = await getDoc(doc(db, 'events', id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

// Get every event in the collection.
export const getAllEvents = async () => {
  const snapshot = await getDocs(collection(db, 'events'))
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

// using the cloud function to create a new event, it returns the new event's id
const createEventCallable = httpsCallable(functions, 'createEvent')

export const createEvent = async (eventData) => {
  const result = await createEventCallable(eventData)
  return result.data.id
}