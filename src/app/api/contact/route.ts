import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, phone, vehicle, message } = body;

    if (!firstName || !phone || !message) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Fetch dynamic SMTP settings from DB
    const settings = await prisma.settings.findMany({
      where: { key: { in: ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'contact_email'] } },
    });
    const cfg: Record<string, string> = {};
    settings.forEach((s) => { cfg[s.key] = s.value; });

    const contactEmail = cfg['contact_email'] || process.env.SMTP_TO_EMAIL || 'info@mysparezone.co.ke';
    const smtpHost = cfg['smtp_host'] || process.env.SMTP_HOST;
    const smtpPort = parseInt(cfg['smtp_port'] || process.env.SMTP_PORT || '587');
    const smtpUser = cfg['smtp_user'] || process.env.SMTP_USER;
    const smtpPass = cfg['smtp_pass'] || process.env.SMTP_PASS;

    if (smtpHost && smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: `"My Spare Zone Website" <${smtpUser}>`,
        to: contactEmail,
        subject: `New Inquiry from ${firstName} ${lastName || ''}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px;">
            <h2 style="color:#0033A0;margin-bottom:16px;">New Website Inquiry</h2>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:8px;font-weight:bold;color:#555;">Name:</td><td style="padding:8px;">${firstName} ${lastName || ''}</td></tr>
              <tr style="background:#f9fafb;"><td style="padding:8px;font-weight:bold;color:#555;">Phone:</td><td style="padding:8px;">${phone}</td></tr>
              <tr><td style="padding:8px;font-weight:bold;color:#555;">Vehicle:</td><td style="padding:8px;">${vehicle || 'Not specified'}</td></tr>
              <tr style="background:#f9fafb;"><td style="padding:8px;font-weight:bold;color:#555;">Message:</td><td style="padding:8px;">${message}</td></tr>
            </table>
            <p style="margin-top:24px;color:#888;font-size:12px;">Sent from mysparezone.co.ke contact form</p>
          </div>
        `,
      });
    } else {
      console.warn('SMTP not fully configured – email not sent. Configure smtp_* keys in Settings.');
    }

    return NextResponse.json({ success: true, message: 'Inquiry received!' });
  } catch (error) {
    console.error('Contact error:', error);
    return NextResponse.json({ success: false, error: 'Failed to send message' }, { status: 500 });
  }
}
