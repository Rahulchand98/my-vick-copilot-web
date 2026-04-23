import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT || 587),
  secure: false,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export async function sendVerificationEmail(to: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/verify?token=${token}`;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || `VickCopilot <${process.env.EMAIL_SERVER_USER}>`,
    to,
    subject: 'Verify your VickCopilot account',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px 24px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:24px">
          <div style="width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#7c3aed,#4f46e5);display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;color:#fff">V</div>
          <span style="font-weight:700;font-size:16px">VickCopilot</span>
        </div>
        <h2 style="font-size:20px;font-weight:800;margin:0 0 8px">Verify your email</h2>
        <p style="color:#6b7280;margin:0 0 24px;font-size:14px">Click the button below to verify your email address and activate your account.</p>
        <a href="${url}" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-weight:700;font-size:14px">Verify Email</a>
        <p style="color:#9ca3af;font-size:12px;margin-top:24px">This link expires in 24 hours. If you didn't sign up, ignore this email.</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || `VickCopilot <${process.env.EMAIL_SERVER_USER}>`,
    to,
    subject: 'Reset your VickCopilot password',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px 24px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:24px">
          <div style="width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#7c3aed,#4f46e5);display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;color:#fff">V</div>
          <span style="font-weight:700;font-size:16px">VickCopilot</span>
        </div>
        <h2 style="font-size:20px;font-weight:800;margin:0 0 8px">Reset your password</h2>
        <p style="color:#6b7280;margin:0 0 24px;font-size:14px">Click the button below to set a new password. This link expires in 1 hour.</p>
        <a href="${url}" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-weight:700;font-size:14px">Reset Password</a>
        <p style="color:#9ca3af;font-size:12px;margin-top:24px">If you didn't request this, ignore this email. Your password won't change.</p>
      </div>
    `,
  });
}
