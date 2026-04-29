const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
  }

  async sendWelcomeEmail(email, username) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Welcome to Exam Preparation Platform',
        html: `
          <h1>Welcome ${username}!</h1>
          <p>Thank you for joining our exam preparation platform.</p>
          <p>Start practicing now and achieve your goals!</p>
        `
      });
    } catch (error) {
      console.error('Error sending welcome email:', error);
    }
  }

  async sendContestReminder(email, username, contestTitle, startTime) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: `Contest Reminder: ${contestTitle}`,
        html: `
          <h1>Hi ${username},</h1>
          <p>This is a reminder that the contest "${contestTitle}" is starting soon!</p>
          <p>Start Time: ${new Date(startTime).toLocaleString()}</p>
          <p>Good luck!</p>
        `
      });
    } catch (error) {
      console.error('Error sending contest reminder:', error);
    }
  }

  async sendPasswordReset(email, resetToken) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Password Reset Request',
        html: `
          <h1>Password Reset</h1>
          <p>You requested a password reset. Click the link below to reset your password:</p>
          <a href="${resetUrl}">Reset Password</a>
          <p>If you didn't request this, please ignore this email.</p>
          <p>This link expires in 1 hour.</p>
        `
      });
    } catch (error) {
      console.error('Error sending password reset email:', error);
    }
  }
}

module.exports = new EmailService();