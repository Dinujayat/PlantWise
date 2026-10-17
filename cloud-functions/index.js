const { onCall, HttpsError } = require('firebase-functions/v2/https')
const { defineSecret } = require('firebase-functions/params')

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