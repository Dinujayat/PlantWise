import { doc, getDoc, setDoc, updateDoc, deleteDoc, increment, serverTimestamp } from 'firebase/firestore' 
import { db } from '@/firebase/init' 

// Check if the user is registered for the event
export const isRegistered = async (eventId, uid) => { 
    const snap = await getDoc(doc(db, 'events', eventId, 'registrations', uid)) 
    return snap.exists() 
}


// This function registers a user for an event.
export const registerForEvent = async (eventId, uid, username, email) => { 

    const eventRef = doc(db, 'events', eventId) 

    // firestore is set to reject this if the event is already full 
    await updateDoc(eventRef, { spotsLeft: increment(-1) }) 

    try { 
        await setDoc(doc(db, 'events', eventId, 'registrations', uid), {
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
export const cancelRegistration = async (eventId, uid) => { 
    await deleteDoc(doc(db, 'events', eventId, 'registrations', uid)) 
    await updateDoc(doc(db, 'events', eventId), { spotsLeft: increment(1) }) 
}