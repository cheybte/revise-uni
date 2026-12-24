import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';

// Envoi des emails (en développement : Mailpit les attrape sur http://localhost:8025)
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private readonly transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'localhost',
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: false,
  });

  private readonly expediteur =
    process.env.MAIL_FROM ?? 'RéviseUni <no-reply@reviseuni.local>';

  // Email avec un code à 6 chiffres
  async envoyerCode(destinataire: string, sujet: string, intro: string, code: string) {
    await this.transport.sendMail({
      from: this.expediteur,
      to: destinataire,
      subject: sujet,
      text: `${intro}\n\nTon code : ${code}\n\nIl expire dans 5 minutes.\nSi tu n'es pas à l'origine de cette demande, ignore cet email.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
          <h2 style="color:#1e5aa8">🎓 RéviseUni</h2>
          <p>${intro}</p>
          <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#1e5aa8">${code}</p>
          <p>Ce code expire dans <b>5 minutes</b>.</p>
          <p style="color:#888;font-size:12px">Si tu n'es pas à l'origine de cette demande, ignore cet email.</p>
        </div>`,
    });
    this.logger.log(`Email « ${sujet} » envoyé à ${destinataire}`);
  }
}