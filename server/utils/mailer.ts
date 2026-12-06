import { createTransport } from "nodemailer";

import type { Transporter } from "nodemailer";

const runtimeConfig = useRuntimeConfig();

export function getMailTransporter(): Transporter {
  const auth = {
    user: runtimeConfig.SMTP_LOGIN || "",
    pass: runtimeConfig.SMTP_PASS || "",
  };

  if (runtimeConfig.SMTP_HOST) {
    const port = Number(runtimeConfig.SMTP_PORT || 465);
    const secure = runtimeConfig.SMTP_SECURE
      ? runtimeConfig.SMTP_SECURE === "true"
      : port === 465;
    return createTransport({
      host: runtimeConfig.SMTP_HOST,
      port,
      secure,
      auth,
    });
  }

  return createTransport({ service: "gmail", auth });
}
