import "dotenv/config";
import nodemailer from "nodemailer";

const argv = parseArgs(process.argv.slice(2));

if (argv.help || argv.h) {
  printUsage();
  process.exit(0);
}

const host = required("MAIL_HOST", argv.host);
const port = parsePort(required("MAIL_PORT", argv.port ?? process.env.MAIL_PORT));
const user = required("MAIL_USER", argv.user);
const pass = required("MAIL_PASS", argv.pass);

let secure = resolveSecure(argv.secure ?? process.env.MAIL_SECURE, port);
if (argv["no-secure"] || argv.insecure) secure = false;
if (argv.secure === true) secure = true;

const fromAddress = argv.from || process.env.MAIL_FROM || user;
const fromName =
  argv["from-name"] || process.env.MAIL_FROM_NAME || process.env.MAIL_NAME;
const from = fromName ? `${fromName} <${fromAddress}>` : fromAddress;
const to = argv.to || process.env.MAIL_TO || process.env.TEST_TO || user;
const subject = argv.subject || process.env.MAIL_SUBJECT || "Tes SMTP";
const text = argv.text || process.env.MAIL_TEXT || "Halo dari Nodemailer";
const html = argv.html || process.env.MAIL_HTML;
const skipSend = Boolean(
  argv["no-send"] || argv["skip-send"] || argv["verify-only"] || argv["dry-run"]
);

const transporter = nodemailer.createTransport({
  host,
  port,
  secure,
  auth: { user, pass },
});

console.log("[config]", {
  host,
  port,
  secure,
  from,
  to,
  sendMail: !skipSend,
});

(async () => {
  try {
    const ok = await transporter.verify();
    console.log("SMTP connection verified:", ok);

    if (skipSend) {
      console.log("Verification only; skipping test email send.");
      return;
    }

    const message = { from, to, subject, text };
    if (html) message.html = html;

    const info = await transporter.sendMail(message);
    console.log("Message sent:", info.messageId);
  } catch (err) {
    console.error("SMTP test failed:", err.message || err);

    if (err.responseCode) {
      console.error("SMTP response code:", err.responseCode);
    }

    if (err.response && typeof err.response === "string") {
      console.error("SMTP response:", err.response);
    }

    if (String(err.responseCode) === "553") {
      console.error(
        "Hint: Server menolak pengirim. Pastikan MAIL_FROM sesuai akun login, alias sudah diverifikasi, dan relay eksternal diizinkan."
      );
    }

    process.exitCode = 1;
  }
})();

function required(envName, override) {
  if (hasValue(override)) return override;
  return must(envName);
}

function must(name) {
  const value = process.env[name];
  if (!hasValue(value)) throw new Error(`ENV ${name} wajib diisi`);
  return value;
}

function hasValue(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === "string" && value.trim() === "") return false;
  return true;
}

function parsePort(value) {
  const portNumber = Number(value);
  if (!Number.isInteger(portNumber) || portNumber <= 0) {
    throw new Error(`MAIL_PORT harus berupa angka valid, dapat: ${value}`);
  }
  return portNumber;
}

function resolveSecure(value, port) {
  return parseBoolean(value, Number(port) === 465);
}

function parseBoolean(value, fallback) {
  if (!hasValue(value)) return fallback;
  if (typeof value === "boolean") return value;
  const normalized = String(value).trim().toLowerCase();
  if (["1", "true", "yes", "y", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "n", "off"].includes(normalized)) return false;
  throw new Error(`Tidak dapat mengubah nilai "${value}" menjadi boolean.`);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const current = argv[i];
    if (current === "-h" || current === "--help") {
      args.help = true;
      continue;
    }
    if (current.startsWith("--")) {
      const withoutPrefix = current.slice(2);
      const eqIndex = withoutPrefix.indexOf("=");
      if (eqIndex !== -1) {
        const key = withoutPrefix.slice(0, eqIndex);
        const value = withoutPrefix.slice(eqIndex + 1);
        args[key] = value;
      } else {
        const next = argv[i + 1];
        if (next && !next.startsWith("-")) {
          args[withoutPrefix] = next;
          i += 1;
        } else {
          args[withoutPrefix] = true;
        }
      }
      continue;
    }
    if (!Array.isArray(args._)) args._ = [];
    args._.push(current);
  }
  return args;
}

function printUsage() {
  const lines = [
    "SMTP tester CLI",
    "Pemakaian: node index.js [opsi]",
    "",
    "Variabel environment penting:",
    "  MAIL_HOST        host SMTP (contoh: smtp.zoho.com)",
    "  MAIL_PORT        port SMTP (contoh: 465 atau 587)",
    "  MAIL_USER        username / alamat email login",
    "  MAIL_PASS        password atau app password",
    "Opsional:",
    "  MAIL_SECURE      true/false (default true bila port 465)",
    "  MAIL_FROM        alamat pengirim (default MAIL_USER)",
    "  MAIL_FROM_NAME   nama tampilan pengirim",
    "  MAIL_TO          alamat tujuan default",
    "  MAIL_SUBJECT     subjek default email uji",
    "  MAIL_TEXT        isi text email uji",
    "  MAIL_HTML        isi HTML email uji",
    "",
    "Opsi CLI (override env di atas):",
    "  --host=HOST",
    "  --port=PORT",
    "  --user=USER",
    "  --pass=PASS",
    "  --from=EMAIL",
    "  --from-name=NAME",
    "  --to=EMAIL",
    "  --subject=TEXT",
    "  --text=TEXT",
    "  --html=HTML",
    "  --secure=true|false",
    "  --verify-only / --no-send",
    "  --help             tampilkan bantuan ini",
    "",
    "Contoh:",
    "  MAIL_HOST=smtp.zoho.com MAIL_PORT=587 MAIL_USER=nama@domain.com \\",
    "  MAIL_PASS=app_password npm start -- --to=cek@domain.com",
  ];
  console.log(lines.join("\n"));
}
