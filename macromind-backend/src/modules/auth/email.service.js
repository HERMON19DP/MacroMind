const { Resend } = require("resend");

let resendClient;

function getResendClient() {
  if (resendClient) return resendClient;

  const { RESEND_API_KEY } = process.env;

  if (!RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing");
  }

  resendClient = new Resend(RESEND_API_KEY);

  return resendClient;
}

async function sendEmail(payload) {
  const resend = getResendClient();

  const { data, error } = await resend.emails.send(payload);

  if (error) {
    const err = new Error(error.message || "Email delivery failed");
    err.code = error.name || "RESEND_ERROR";
    throw err;
  }

  return data;
}

async function sendVerificationOtp(email, otp) {
  await sendEmail({
    from: process.env.EMAIL_FROM || "onboarding@resend.dev",
    to: email,
    subject: "Verify your MacroMind account",
    text: [
      `Your MacroMind verification code is ${otp}.`,
      "",
      "This code expires in 10 minutes.",
      "If you did not request this code, you can ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;">
        <h2>Verify your MacroMind account</h2>
        <p>Enter this code to finish creating your account:</p>
        <p style="font-size: 30px; font-weight: bold; letter-spacing: 8px;">
          ${otp}
        </p>
        <p>This code expires in 10 minutes.</p>
        <p>If you did not request this code, ignore this email.</p>
      </div>
    `,
  });
}

async function sendBugReportEmail(report) {
  const attachments = (report.screenshots || []).map((file) => ({
    filename: file.filename,
    content: file.file_data,
    contentType: file.mime_type,
  }));

  await sendEmail({
    from: process.env.EMAIL_FROM || "onboarding@resend.dev",
    to: process.env.BUG_REPORT_TO || process.env.SMTP_USER,
    subject: `[MacroMind Bug Report] ${report.title}`,
    text: [
      `Report ID: ${report.id}`,
      `User ID: ${report.user_id}`,
      `Submitted: ${report.created_at}`,
      "",
      "Title:",
      report.title,
      "",
      "Description:",
      report.description,
      "",
      `Screenshots attached: ${attachments.length}`,
    ].join("\n"),
    attachments,
  });
}

module.exports = {
  sendVerificationOtp,
  sendBugReportEmail,
};
