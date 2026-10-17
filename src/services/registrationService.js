import { doc, getDoc, setDoc, updateDoc, deleteDoc, increment, serverTimestamp, collectionGroup, query, where, getDocs } from 'firebase/firestore' 
import { db } from '@/firebase/init' 
import { getEvent } from '@/services/eventService'

// Check if the user is registered for the event
const isRegistered = async (eventId, uid) => { 
    const snap = await getDoc(doc(db, 'events', eventId, 'registrations', uid)) 
    return snap.exists() 
}


// This function registers a user for an event.
const registerForEvent = async (eventId, uid, username, email) => { 

    const eventRef = doc(db, 'events', eventId) 

    // firestore is set to reject this if the event is already full 
    await updateDoc(eventRef, { spotsLeft: increment(-1) }) 

    try { 
        await setDoc(doc(db, 'events', eventId, 'registrations', uid), {
            uid,
            username, 
            email, 
            registeredAt: serverTimestamp() 
        }) 
    } catch (error) { 
        // saving the registration failed, giving the spot back 
        await updateDoc(eventRef, { spotsLeft: increment(1) }) 
        throw error 
    } 
}

// This function cancels a user's registration for an event. 
// It deletes the registration document and increments the spotsLeft field in the event document.
const cancelRegistration = async (eventId, uid) => { 
    await deleteDoc(doc(db, 'events', eventId, 'registrations', uid)) 
    await updateDoc(doc(db, 'events', eventId), { spotsLeft: increment(1) }) 
}

// getting every event this user has registered for
const getMyEvents = async (uid) => { 
    const q = query(collectionGroup(db, 'registrations'), where('uid', '==', uid)) 
    const snapshot = await getDocs(q) 
    // each registration sits inside an event, so go up two levels to get the event's id 
    const eventIds = snapshot.docs.map((d) => d.ref.parent.parent.id) 
    // load all the events at the same time 
    const events = await Promise.all(eventIds.map((id) => getEvent(id))) 
    return events.filter((event) => event !== null) 
}

export {isRegistered, registerForEvent, cancelRegistration, getMyEvents}