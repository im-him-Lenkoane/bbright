const { transporter } = require('../config/email');

const FROM = `"${process.env.EMAIL_FROM_NAME || 'Brave & Bright Co.'}" <${process.env.EMAIL_FROM || 'hello@bravebright.co.za'}>`;

function html(title, body) {
  return `<!DOCTYPE html><html><body style="font-family:Nunito,sans-serif;background:#FFFDF7;padding:32px;">
<div style="max-width:600px;margin:0 auto;background:white;border-radius:18px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
<div style="background:linear-gradient(135deg,#FFD84D,#FF7A5C);padding:32px;text-align:center;">
<h1 style="color:#2D2A26;font-size:28px;margin:0;">⭐ Brave & Bright Co.</h1></div>
<div style="padding:32px;">${body}</div>
<div style="background:#F7F3ED;padding:20px;text-align:center;font-size:12px;color:#6B6560;">
© ${new Date().getFullYear()} Brave & Bright Co. | bravebright.co.za</div></div></body></html>`;
}

const emailService = {
  async send(to, subject, bodyHtml) {
    try {
      await transporter.sendMail({ from: FROM, to, subject, html: html(subject, bodyHtml) });
    } catch (err) { console.error('Email error:', err.message); }
  },

  async sendWelcome(user) {
    await this.send(user.email, '👋 Welcome to Brave & Bright Co.!',
      `<h2>Hi ${user.firstName}! 🌟</h2>
      <p>Welcome to Brave & Bright Co. — where little ones shine!</p>
      <p>Your account is ready. Shop our amazing range of baby clothing, toys, and accessories.</p>
      <a href="${process.env.CLIENT_URL}/shop" style="display:inline-block;background:#FF7A5C;color:white;padding:14px 28px;border-radius:50px;text-decoration:none;font-weight:700;">Start Shopping →</a>`
    );
  },

  async sendOrderConfirmation(user, order) {
    await this.send(user.email, `✅ Order Confirmed — ${order.orderNumber}`,
      `<h2>Order Confirmed! 🎉</h2>
      <p>Hi ${user.firstName}, your order <strong>${order.orderNumber}</strong> has been confirmed.</p>
      <p><strong>Total: R${order.total}</strong></p>
      <a href="${process.env.CLIENT_URL}/order/track/${order.id}" style="display:inline-block;background:#2D2A26;color:white;padding:14px 28px;border-radius:50px;text-decoration:none;font-weight:700;">Track Order →</a>`
    );
  },

  async sendPasswordReset(user, token) {
    const link = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
    await this.send(user.email, '🔐 Reset Your Password',
      `<h2>Password Reset</h2>
      <p>Hi ${user.firstName}, click below to reset your password. This link expires in 1 hour.</p>
      <a href="${link}" style="display:inline-block;background:#5BB8F5;color:white;padding:14px 28px;border-radius:50px;text-decoration:none;font-weight:700;">Reset Password →</a>`
    );
  },

  async sendComplaintAcknowledgement(user, complaint) {
    await this.send(user.email, `📋 Complaint Received — ${complaint.ticketNumber}`,
      `<h2>We've received your complaint</h2>
      <p>Hi ${user.firstName}, ticket <strong>${complaint.ticketNumber}</strong> has been logged.</p>
      <p>We'll respond within 24 hours. You can track your complaint in your account.</p>`
    );
  },

  async sendLowStockAlert(officer, product, qty) {
    await this.send(officer.user?.email || '', `⚠️ Low Stock Alert — ${product.name}`,
      `<h2>Stock Running Low</h2>
      <p>Hi ${officer.name}, <strong>${product.name}</strong> is running low.</p>
      <p>Current stock: <strong>${qty} units</strong></p>
      <p>Please contact admin to arrange a restock.</p>`
    );
  }
};

module.exports = { emailService };
