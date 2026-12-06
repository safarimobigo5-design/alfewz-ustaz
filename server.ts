import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

interface SendContractPdfBody {
  fileName?: string;
  pdfBase64?: string;
  caption?: string;
  contractId?: string;
  ustazName?: string;
}

async function startServer() {
  const app = express();

  // Allow up to 25MB JSON payloads for multi-page high-resolution contract PDFs
  app.use(express.json({ limit: '25mb' }));

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    const hasBotToken = Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim());
    const hasChatId = Boolean(process.env.TELEGRAM_CHAT_ID?.trim());
    res.json({
      ok: true,
      telegramBotConfigured: hasBotToken && hasChatId,
    });
  });

  // Server-side Telegram Bot PDF delivery endpoint
  app.post('/api/send-contract-pdf', async (req, res) => {
    try {
      const body = (req.body || {}) as SendContractPdfBody;
      const fileName = (body.fileName || 'Quran_Teacher_Contract.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
      const pdfBase64 = body.pdfBase64 || '';
      const caption = (body.caption || '').slice(0, 1000);

      if (!pdfBase64) {
        return res.status(400).json({
          ok: false,
          sentViaBot: false,
          configured: false,
          error: 'Missing PDF payload.',
        });
      }

      const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
      const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

      if (!botToken || !chatId) {
        // Bot credentials are not configured; let client seamlessly use Web Share / Direct Group link
        return res.status(200).json({
          ok: false,
          sentViaBot: false,
          configured: false,
          reason: 'telegram_bot_not_configured',
        });
      }

      // Decode base64 (strip optional data URI prefix if present)
      const cleanBase64 = pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64;
      const pdfBuffer = Buffer.from(cleanBase64, 'base64');

      const form = new FormData();
      form.append('chat_id', chatId);
      if (caption) {
        form.append('caption', caption);
      }
      const pdfBlob = new Blob([pdfBuffer], { type: 'application/pdf' });
      form.append('document', pdfBlob, fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);

      const tgResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendDocument`, {
        method: 'POST',
        body: form,
      });

      const tgData = (await tgResponse.json()) as { ok?: boolean; description?: string };

      if (!tgResponse.ok || !tgData.ok) {
        console.error('Telegram sendDocument error:', tgData);
        return res.status(502).json({
          ok: false,
          sentViaBot: false,
          configured: true,
          error: tgData.description || 'Failed to deliver PDF to Telegram.',
        });
      }

      return res.status(200).json({
        ok: true,
        sentViaBot: true,
        configured: true,
      });
    } catch (err) {
      console.error('Error in /api/send-contract-pdf:', err);
      return res.status(500).json({
        ok: false,
        sentViaBot: false,
        error: 'Internal server error while sending PDF.',
      });
    }
  });

  // Mount Vite middleware in development, or serve built static files in production
  const distPath = path.resolve(__dirname, 'dist');
  const lifecycle = process.env.npm_lifecycle_event;
  const kService = process.env.K_SERVICE || '';
  const isProduction =
    lifecycle === 'start' ||
    (lifecycle !== 'dev' &&
      (process.env.NODE_ENV === 'production' ||
        (Boolean(kService) && !kService.startsWith('ais-dev-') && process.env.NODE_ENV !== 'development')));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(distPath)) {
      app.use(
        express.static(distPath, {
          setHeaders: (res, filePath) => {
            if (
              filePath.endsWith('index.html') ||
              filePath.endsWith('sw.js') ||
              filePath.endsWith('registerSW.js') ||
              filePath.endsWith('manifest.webmanifest')
            ) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            }
          },
        })
      );
      app.get('*', (req, res) => {
        if (
          req.path.startsWith('/assets/') ||
          req.path.startsWith('/api/') ||
          /\.(js|mjs|css|map|png|jpg|jpeg|svg|ico|webp|woff2?|json|webmanifest)$/i.test(req.path)
        ) {
          return res.status(404).end();
        }
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        return res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      console.warn('Production mode active but dist/ directory was not found.');
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
