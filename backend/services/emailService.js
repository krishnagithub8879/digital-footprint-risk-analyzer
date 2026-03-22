const nodemailer = require('nodemailer')

// Configure transporter
// In production: use SendGrid, Mailgun, or AWS SES
const createTransporter = () => {
  return nodemailer.createTransport({
    host:   process.env.SMTP_HOST   || 'smtp.gmail.com',
    port:   process.env.SMTP_PORT   || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  })
}

const sendAlertEmail = async ({ to, name, alertType, alertTitle, alertMessage }) => {
  if (!process.env.SMTP_USER) {
    console.log(`[Email skipped] No SMTP config — would send to ${to}: ${alertTitle}`)
    return
  }

  const transporter = createTransporter()

  const colors = {
    critical: '#ef4444',
    warning:  '#f59e0b',
    info:     '#06b6d4',
  }

  const color = colors[alertType] || colors.info

  const html = `
    <div style="font-family: Inter, sans-serif; max-width: 500px; margin: 0 auto; background: #0d1b2e; color: #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #06b6d4, #3b82f6); padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 22px; letter-spacing: 0.1em;">DFRA</h1>
        <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0; font-size: 12px;">Digital Footprint Risk Analyzer</p>
      </div>
      <div style="padding: 28px;">
        <p style="color: #94a3b8; margin: 0 0 16px;">Hi ${name},</p>
        <div style="background: rgba(255,255,255,0.04); border: 1px solid ${color}40; border-left: 3px solid ${color}; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
          <div style="color: ${color}; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 6px;">${alertType}</div>
          <div style="color: #e2e8f0; font-weight: 600; font-size: 15px; margin-bottom: 6px;">${alertTitle}</div>
          <div style="color: #94a3b8; font-size: 13px; line-height: 1.6;">${alertMessage}</div>
        </div>
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="display: block; text-align: center; background: linear-gradient(135deg, #06b6d4, #3b82f6); color: white; text-decoration: none; padding: 12px; border-radius: 8px; font-weight: 600; font-size: 14px;">
          View Full Report
        </a>
      </div>
      <div style="padding: 16px 28px; border-top: 1px solid rgba(255,255,255,0.06); text-align: center;">
        <p style="color: #334155; font-size: 11px; margin: 0;">DFRA Security Alert — you can manage notifications in Settings</p>
      </div>
    </div>
  `

  await transporter.sendMail({
    from:    `"DFRA Security" <${process.env.SMTP_USER}>`,
    to,
    subject: `[DFRA] ${alertType.toUpperCase()}: ${alertTitle}`,
    html,
  })
}

module.exports = { sendAlertEmail }
