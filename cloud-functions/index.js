const { onCall, HttpsError, onRequest } = require('firebase-functions/v2/https')
const { defineSecret } = require('firebase-functions/params')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore, FieldValue } = require('firebase-admin/firestore')

initializeApp()

const brevoKey = defineSecret('BREVO_API_KEY')
const senderEmail = defineSecret('SENDER_EMAIL')

exports.sendConfirmationEmail = onCall(
  { secrets: [brevoKey, senderEmail], region: 'australia-southeast1' },
  async (request) => {
    // only logged in users can send
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please log in first.')
    }

    const { title, date, suburb } = request.data

    // calendar file the user can open to add the event to their calendar
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@plantwise`,
      `DTSTART;VALUE=DATE:${date.replaceAll('-', '')}`,
      `SUMMARY:${title}`,
      `LOCATION:${suburb}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n')

    // send the email with the calendar file attached
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoKey.value(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: 'PlantWise', email: senderEmail.value() },
        to: [{ email: request.auth.token.email }],
        subject: `You're registered: ${title}`,
        htmlContent: `<p>You're registered for <strong>${title}</strong> on ${date} in ${suburb}.</p><p>Open the attached file to add it to your calendar.</p>`,
        attachment: [
          { name: 'event.ics', content: Buffer.from(ics).toString('base64') }
        ]
      })
    })

    if (!res.ok) {
      console.error(await res.text())
      throw new HttpsError('internal', 'Could not send the email.')
    }

    return { sent: true }
  }
)

// admins can change another user's role (user / organiser / admin)
exports.setUserRole = onCall(
  { region: 'australia-southeast1' },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please log in first.')
    }

    const db = getFirestore()

    // only admins can change roles
    const caller = await db.doc(`users/${request.auth.uid}`).get()
    if (caller.data()?.role !== 'admin') {
      throw new HttpsError('permission-denied', 'Only admins can change roles.')
    }

    const { uid, role } = request.data

    if (!['user', 'organiser', 'admin'].includes(role)) {
      throw new HttpsError('invalid-argument', 'That role does not exist.')
    }

    if (uid === request.auth.uid) {
      throw new HttpsError('failed-precondition', "You can't change your own role.")
    }

    await db.doc(`users/${uid}`).update({ role }) // update the user's role in Firestore
    return { updated: true }
  }
)

// organisers and admins can create a new event
exports.createEvent = onCall(
  { region: 'australia-southeast1' },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please log in first.')
    }

    const db = getFirestore()

    // only organisers and admins can create events
    const caller = await db.doc(`users/${request.auth.uid}`).get()
    const role = caller.data()?.role
    if (role !== 'organiser' && role !== 'admin') {
      throw new HttpsError('permission-denied', 'Only organisers can create events.')
    }

    const { title, description, date, capacity, address, suburb, lat, lng } = request.data

    // checking the details - making sure all the needed fields are filled in and valid
    if (!title || !date || !address || lat == null || lng == null) {
      throw new HttpsError('invalid-argument', 'Please fill in every field and pick an address from the list.')
    }

    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Melbourne' })
    if (date < today) {
      throw new HttpsError('invalid-argument', 'The event date cannot be in the past.')
    }

    if (!Number.isInteger(capacity) || capacity < 10 || capacity > 50) {
      throw new HttpsError('invalid-argument', 'Capacity must be between 10 and 50 people.')
    }

    // not allowing two events in the same suburb on the same day
    const clash = await db.collection('events')
      .where('suburb', '==', suburb)
      .where('date', '==', date)
      .get()

    if (!clash.empty) {
      throw new HttpsError('already-exists', `There is already an event in ${suburb} on ${date}.`)
    }

    const newEvent = await db.collection('events').add({
      title,
      description,
      date,
      suburb,
      address,
      lat,
      lng,
      spotsLeft: capacity,
      organiserId: request.auth.uid,
      createdAt: FieldValue.serverTimestamp()
    })

    return { id: newEvent.id }
  }
)

// for admins to be able to send bulk emails to a list of users.
exports.sendBulkEmail = onCall(
  { secrets: [brevoKey, senderEmail], region: 'australia-southeast1' },
  async (request) => {
    // only admins can send
    const caller = await getFirestore().doc(`users/${request.auth?.uid}`).get()
    if (caller.data()?.role !== 'admin') {
      throw new HttpsError('permission-denied', 'Only admins can send bulk email.')
    }

    const { emails, subject, message } = request.data

    // send each person their own copy
    for (const email of emails) {
      await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': brevoKey.value(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: { name: 'PlantWise', email: senderEmail.value() },
          to: [{ email }],
          subject,
          textContent: message
        })
      })
    }
  }
)


// only shares public event details / no ids of organisers etc.
function publicEvent(doc) {
  const e = doc.data()
  return { id: doc.id, title: e.title, date: e.date, suburb: e.suburb, address: e.address, spotsLeft: e.spotsLeft }
}

// REST route 1, GET all events, optionally suburb
exports.apiEvents = onRequest({ region: 'australia-southeast1', cors: true }, async (req, res) => {
  const snapshot = await getFirestore().collection('events').get()
  let events = snapshot.docs.map(publicEvent)

  if (req.query.suburb) {
    events = events.filter((e) => e.suburb === req.query.suburb)
  }

  res.json(events)
})

// REST route 2, GET one event
exports.apiEvent = onRequest({ region: 'australia-southeast1', cors: true }, async (req, res) => {
  const doc = await getFirestore().doc(`events/${req.query.id}`).get()

  if (!doc.exists) {
    res.status(404).json({ error: 'Event not found' })
    return
  }

  res.json(publicEvent(doc))
})