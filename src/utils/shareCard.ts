import type { Lang } from '../data';
import { logEvent } from './telemetry';

export interface ShareCardOptions {
  name: string;
  district: string;
  themeTitle: string;
  subtitle: string;
  isBadge?: boolean;
  lang: Lang;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export async function generateCertificateBlob(opts: ShareCardOptions): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep Indigo background matching Saathi Metro aesthetic
  const grad = ctx.createLinearGradient(0, 0, 720, 520);
  grad.addColorStop(0, '#1E1B4B');
  grad.addColorStop(1, '#312E81');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 520);

  // Warm accent border
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 680, 480);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, 652, 452);

  // Header brand
  ctx.fillStyle = '#FBBF24';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Saathi · ShikshaLokam', 360, 84);

  // Medal / Sun emblem
  ctx.beginPath();
  ctx.arc(360, 148, 36, 0, Math.PI * 2);
  ctx.fillStyle = opts.isBadge ? '#F59E0B' : '#EA580C';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(opts.isBadge ? '★' : '✓', 360, 160);

  // Recipient Name + District
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(opts.name || (opts.lang === 'hi' ? 'साथी शिक्षक' : 'Saathi Teacher'), 360, 232);

  if (opts.district) {
    ctx.fillStyle = '#C7D2FE';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(opts.district, 360, 266);
  }

  // Theme & Achievement
  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 24px system-ui, sans-serif';
  const nextY = wrapText(ctx, opts.themeTitle, 360, 322, 580, 32);

  ctx.fillStyle = '#E0E7FF';
  ctx.font = '600 22px system-ui, sans-serif';
  wrapText(ctx, opts.subtitle, 360, nextY + 14, 580, 30);

  // Footer trust strip
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText('ShikshaLokam · Mantra4Change · Shikshagraha', 360, 464);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function shareWinImage(opts: ShareCardOptions): Promise<'webshare' | 'download_wa'> {
  const blob = await generateCertificateBlob(opts);
  logEvent('share_card_generated', { is_badge: Boolean(opts.isBadge) }, opts.lang);

  const shareText =
    opts.lang === 'hi'
      ? `${opts.name} (${opts.district || 'साथी स्कूल'}) — "${opts.themeTitle}" · ${opts.subtitle} — साथी · ShikshaLokam`
      : `${opts.name} (${opts.district || 'Saathi School'}) — "${opts.themeTitle}" · ${opts.subtitle} — Saathi · ShikshaLokam`;

  if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const file = new File([blob], 'saathi-achievement.png', { type: 'image/png' });
    const navShare = navigator as unknown as {
      canShare?: (data: { files: File[] }) => boolean;
      share: (data: { files?: File[]; title?: string; text?: string }) => Promise<void>;
    };
    if (!navShare.canShare || navShare.canShare({ files: [file] })) {
      try {
        await navShare.share({
          files: [file],
          title: 'Saathi · ShikshaLokam',
          text: shareText,
        });
        logEvent('share_tapped', { channel: 'web_share_image' }, opts.lang);
        return 'webshare';
      } catch {
        // User cancelled or file share unsupported -> fall back below
      }
    }
  }

  // Fallback: trigger PNG image download + open prefilled Hindi WhatsApp text
  if (blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'saathi-certificate.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  logEvent('share_tapped', { channel: 'download_and_wa' }, opts.lang);
  return 'download_wa';
}
