import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore'
import { db } from '@/firebase/init'

// Fetch all ratings for a given event, and return the average score, count of ratings, and an array of individual scores
export const fetchRatings = async (eventId) => {
  const snapshot = await getDocs(collection(db, 'events', eventId, 'ratings'))
  const scores = snapshot.docs.map((d) => ({ uid: d.id, score: d.data().score }))
  const count = scores.length
  const average = count
    ? scores.reduce((sum, r) => sum + r.score, 0) / count
    : 0
  return { average, count, scores }
}


// Save a rating for a given event and user
export const saveRating = async (eventId, uid, score) => {
  await setDoc(doc(db, 'events', eventId, 'ratings', uid), {
    score,
    createdAt: new Date()
  })
}

// Remove a rating for a given event and user
export const removeRating = async (eventId, uid) => {
  await deleteDoc(doc(db, 'events', eventId, 'ratings', uid))
}

// Fetch a report of all events with their average ratings and rating counts
export const fetchEventReport = async () => {
  const eventsSnap = await getDocs(collection(db, 'events'))

  const rows = await Promise.all(
    eventsSnap.docs.map(async (eventDoc) => {
      const { average, count } = await fetchRatings(eventDoc.id)
      return {
        id: eventDoc.id,
        title: eventDoc.data().title,
        suburb: eventDoc.data().suburb,
        date: eventDoc.data().date,
        average,
        count
      }
    })
  )

  return rows
}