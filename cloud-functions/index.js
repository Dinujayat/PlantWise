const { onCall, HttpsError } = require('firebase-functions/v2/https')
const { defineSecret } = require('firebase-functions/params')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')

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