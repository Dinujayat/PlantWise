import { httpsCallable } from 'firebase/functions'
import { functions } from '@/firebase/init'

const sendConfirmation = httpsCallable(functions, 'sendConfirmationEmail')

// send a confirmation email to the user with an attached calendar file
export const sendConfirmationEmail = async (event) => {
  await sendConfirmation({ title: event.title, date: event.date, suburb: event.suburb })
}