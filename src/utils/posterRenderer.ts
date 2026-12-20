import type { PosterDesignConfig } from '../types/academy';
import { POSTER_ASPECT_SPECS, POSTER_PALETTES } from './posterLogic';

function fitFontText(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: string,
  startSize: number,
  minSize: number,
  fontFamily: string,
  maxWidth: number,
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return size;
    }
    size -= 2;
  }
  return minSize;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === '')) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawAcademicCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  accentColor: string,
  bookStroke: string,
) {
  ctx.save();
  // Subtle sun rays
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i += 1) {
    const angle = -Math.PI / 2 + i * 0.32;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 26, cy - 6 + Math.sin(angle) * 26);
    ctx.lineTo(cx + Math.cos(angle) * 38, cy - 6 + Math.sin(angle) * 38);
    ctx.stroke();
  }

  // Rising sun half-circle
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 16, Math.PI, 0);
  ctx.fill();

  // Open book pages
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = bookStroke;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 2);
  ctx.quadraticCurveTo(cx - 22, cy - 6, cx - 40, cy + 2);
  ctx.lineTo(cx - 40, cy + 26);
  ctx.quadraticCurveTo(cx - 20, cy + 19, cx, cy + 26);
  ctx.quadraticCurveTo(cx + 20, cy + 19, cx + 40, cy + 26);
  ctx.lineTo(cx + 40, cy + 2);
  ctx.quadraticCurveTo(cx + 22, cy - 6, cx, cy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center spine
  ctx.beginPath();
  ctx.moveTo(cx, cy + 2);
  ctx.lineTo(cx, cy + 26);
  ctx.stroke();
  ctx.restore();
}

export function renderAdPosterToCanvas(
  canvas: HTMLCanvasElement,
  config: PosterDesignConfig,
): void {
  const aspect = POSTER_ASPECT_SPECS[config.aspectRatio];
  const palette = POSTER_PALETTES[config.paletteId];
  const W = aspect.width; // 1080
  const H = aspect.height; // 1350 | 1080 | 1920

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDarkTheme = config.templateId === 'midnight-prestige';
  const isStory = config.aspectRatio === 'story';
  const isSquare = config.aspectRatio === 'square';
  const bnFont = '"Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  const enFont = '"Plus Jakarta Sans", "Hind Siliguri", sans-serif';

  // 1. Canvas Background
  if (isDarkTheme) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#090d16');
    bgGrad.addColorStop(0.55, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = palette.surface;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle architectural grid dots
  ctx.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)';
  for (let gx = 36; gx < W; gx += 36) {
    for (let gy = 36; gy < H; gy += 36) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Template decorative top header band height
  const headerH = isSquare ? 286 : isStory ? 440 : 340;
  const padX = 56;

  // 2. Header Area by Template
  if (config.templateId === 'midnight-prestige') {
    // Glowing radial accent top center
    const glow = ctx.createRadialGradient(W / 2, 110, 20, W / 2, 110, 460);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, headerH + 60);

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, W - 48, H - 48);
  } else if (config.templateId === 'emerald-modern') {
    const hdrGrad = ctx.createLinearGradient(0, 0, W, headerH);
    hdrGrad.addColorStop(0, palette.primary);
    hdrGrad.addColorStop(1, palette.secondary);
    ctx.fillStyle = hdrGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, headerH - 36);
    ctx.quadraticCurveTo(W / 2, headerH + 28, 0, headerH - 36);
    ctx.closePath();
    ctx.fill();
  } else if (config.templateId === 'urgent-batch') {
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, W, headerH);

    // Bold crimson/secondary diagonal corner ribbon
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, headerH - 18, W, 18);
  } else {
    // royal-classic
    const hdrGrad = ctx.createLinearGradient(0, 0, 0, headerH);
    hdrGrad.addColorStop(0, palette.primary);
    hdrGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = hdrGrad;
    ctx.fillRect(0, 0, W, headerH);

    ctx.fillStyle = palette.accent;
    ctx.fillRect(0, headerH, W, 10);
  }

  // Top Hook (Left) & Offer Badge (Right)
  const topRowY = isStory ? 66 : 44;
  ctx.textAlign = 'left';
  ctx.fillStyle = isDarkTheme ? '#fde047' : palette.accent;
  const hookSize = fitFontText(ctx, config.promoHook, '600', 24, 17, bnFont, 540);
  ctx.font = `600 ${hookSize}px ${bnFont}`;
  ctx.fillText(config.promoHook, padX, topRowY + 26);

  // Offer badge pill (top right)
  ctx.font = `700 22px ${bnFont}`;
  const badgeText = config.offerBadge;
  const badgeW = Math.min(390, Math.max(220, ctx.measureText(badgeText).width + 44));
  ctx.fillStyle = config.templateId === 'urgent-batch' ? palette.secondary : palette.accent;
  ctx.beginPath();
  ctx.roundRect(W - padX - badgeW, topRowY - 4, badgeW, 44, 22);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle =
    config.templateId === 'urgent-batch' ? '#ffffff' : palette.textOnAccent;
  const badgeSize = fitFontText(ctx, badgeText, '700', 22, 16, bnFont, badgeW - 24);
  ctx.font = `700 ${badgeSize}px ${bnFont}`;
  ctx.fillText(badgeText, W - padX - badgeW / 2, topRowY + 26);

  // Optional Academic Crest
  let titleOffsetY = isSquare ? 132 : isStory ? 195 : 152;
  if (config.showAcademicCrest && !isSquare) {
    drawAcademicCrest(
      ctx,
      W / 2,
      isStory ? 135 : 106,
      palette.accent,
      palette.secondary,
    );
    titleOffsetY = isStory ? 242 : 190;
  }

  // Main Headline
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  const headMax = isSquare ? 52 : isStory ? 68 : 60;
  const headSize = fitFontText(ctx, config.mainHeadline, '700', headMax, 34, bnFont, W - 120);
  ctx.font = `700 ${headSize}px ${bnFont}`;
  ctx.fillText(config.mainHeadline, W / 2, titleOffsetY);

  // Subject Highlight Ribbon
  const bannerY = titleOffsetY + (isSquare ? 22 : isStory ? 34 : 26);
  const bannerH = isSquare ? 68 : isStory ? 96 : 82;
  const bannerW = Math.min(W - 140, 760);
  ctx.fillStyle =
    config.templateId === 'urgent-batch' ? palette.secondary : palette.accent;
  ctx.beginPath();
  ctx.roundRect((W - bannerW) / 2, bannerY, bannerW, bannerH, 20);
  ctx.fill();

  ctx.fillStyle =
    config.templateId === 'urgent-batch' ? '#ffffff' : palette.textOnAccent;
  const subjSize = fitFontText(
    ctx,
    config.subjectBanner,
    '800',
    isSquare ? 42 : isStory ? 56 : 50,
    28,
    bnFont,
    bannerW - 48,
  );
  ctx.font = `800 ${subjSize}px ${bnFont}`;
  ctx.fillText(config.subjectBanner, W / 2, bannerY + bannerH * 0.68);

  // Tagline below header
  const taglineY = headerH + (isSquare ? 42 : isStory ? 72 : 52);
  ctx.fillStyle = isDarkTheme ? '#cbd5e1' : '#334155';
  const tagSize = fitFontText(ctx, config.tagline, '600', isStory ? 30 : 26, 18, bnFont, W - 120);
  ctx.font = `600 ${tagSize}px ${bnFont}`;
  ctx.fillText(config.tagline, W / 2, taglineY);

  // 3. Subject Cards Region
  const cardsTopY = taglineY + (isSquare ? 26 : isStory ? 44 : 34);
  const footerH = isSquare ? 236 : isStory ? 360 : 284;
  const highlightsH = isSquare ? 94 : isStory ? 140 : 114;
  const cardsBottomLimit = H - footerH - highlightsH - (isSquare ? 36 : isStory ? 64 : 46);
  const availableCardsH = cardsBottomLimit - cardsTopY;

  const drawSingleSubjectCard = (
    x: number,
    y: number,
    cardW: number,
    cardH: number,
    title: string,
    accentHex: string,
    bullets: string[],
    motto: string,
  ) => {
    // Card shell
    ctx.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.06)' : '#ffffff';
    ctx.strokeStyle = isDarkTheme ? 'rgba(245, 158, 11, 0.35)' : '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 22);
    ctx.fill();
    ctx.stroke();

    // Header pill inside card
    const innerPad = 20;
    const hdrBoxH = isSquare ? 54 : 68;
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.roundRect(x + innerPad, y + innerPad, cardW - innerPad * 2, hdrBoxH, 14);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    const cardTitleSize = fitFontText(ctx, title, '700', isSquare ? 28 : 34, 20, bnFont, cardW - 64);
    ctx.font = `700 ${cardTitleSize}px ${bnFont}`;
    ctx.fillText(title, x + cardW / 2, y + innerPad + hdrBoxH * 0.66);

    // Bullet points
    const mottoH = isSquare ? 42 : 52;
    const bulletsAreaTop = y + innerPad + hdrBoxH + (isSquare ? 22 : 30);
    const bulletsAreaBottom = y + cardH - innerPad - mottoH - 12;
    const stepY = Math.max(32, (bulletsAreaBottom - bulletsAreaTop) / Math.max(1, bullets.length));

    bullets.forEach((bullet, idx) => {
      const rowY = bulletsAreaTop + idx * stepY + 18;
      // Check circle
      ctx.fillStyle = isDarkTheme ? '#10b981' : '#059669';
      ctx.beginPath();
      ctx.arc(x + innerPad + 16, rowY - 7, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = `700 14px ${enFont}`;
      ctx.fillText('✓', x + innerPad + 16, rowY - 2);

      ctx.textAlign = 'left';
      ctx.fillStyle = isDarkTheme ? '#e2e8f0' : '#1e293b';
      const bSize = fitFontText(
        ctx,
        bullet,
        '500',
        isSquare ? 22 : 26,
        16,
        bnFont,
        cardW - innerPad * 2 - 44,
      );
      ctx.font = `500 ${bSize}px ${bnFont}`;
      ctx.fillText(bullet, x + innerPad + 38, rowY);
    });

    // Bottom Motto strip
    ctx.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.08)' : '#f1f5f9';
    ctx.beginPath();
    ctx.roundRect(x + innerPad, y + cardH - innerPad - mottoH, cardW - innerPad * 2, mottoH, 12);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = isDarkTheme ? palette.accent : accentHex;
    const mottoSize = fitFontText(ctx, motto, '700', isSquare ? 21 : 24, 15, bnFont, cardW - 56);
    ctx.font = `700 ${mottoSize}px ${bnFont}`;
    ctx.fillText(motto, x + cardW / 2, y + cardH - innerPad - mottoH * 0.34);
  };

  if (isStory) {
    // Stacked full-width cards on 9:16 Story for maximum readability
    const gapY = 26;
    const singleCardH = Math.floor((availableCardsH - gapY) / 2);
    const fullW = W - padX * 2;
    drawSingleSubjectCard(
      padX,
      cardsTopY,
      fullW,
      singleCardH,
      config.mathTitle,
      palette.secondary,
      config.mathBullets,
      config.mathMotto,
    );
    drawSingleSubjectCard(
      padX,
      cardsTopY + singleCardH + gapY,
      fullW,
      singleCardH,
      config.englishTitle,
      palette.emerald,
      config.englishBullets,
      config.englishMotto,
    );
  } else {
    // 2-column side-by-side cards on 4:5 Portrait and 1:1 Square
    const gapX = 28;
    const colW = Math.floor((W - padX * 2 - gapX) / 2);
    drawSingleSubjectCard(
      padX,
      cardsTopY,
      colW,
      availableCardsH,
      config.mathTitle,
      palette.secondary,
      config.mathBullets,
      config.mathMotto,
    );
    drawSingleSubjectCard(
      padX + colW + gapX,
      cardsTopY,
      colW,
      availableCardsH,
      config.englishTitle,
      palette.emerald,
      config.englishBullets,
      config.englishMotto,
    );
  }

  // 4. Highlights & Batch Offer Bar
  const stripY = cardsBottomLimit + (isSquare ? 18 : isStory ? 30 : 22);
  ctx.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.05)' : '#ffffff';
  ctx.strokeStyle = isDarkTheme ? 'rgba(245,158,11,0.3)' : '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(padX, stripY, W - padX * 2, highlightsH, 18);
  ctx.fill();
  ctx.stroke();

  const highlightsJoined = config.highlights.filter((h) => h.trim()).join('   ·   ');
  ctx.textAlign = 'center';
  ctx.fillStyle = isDarkTheme ? '#f8fafc' : '#0f172a';
  const hlSize = fitFontText(ctx, highlightsJoined, '600', isStory ? 24 : 22, 15, bnFont, W - 160);
  ctx.font = `600 ${hlSize}px ${bnFont}`;
  ctx.fillText(highlightsJoined, W / 2, stripY + highlightsH * 0.42);

  ctx.fillStyle = isDarkTheme ? palette.accent : palette.secondary;
  const offerSize = fitFontText(
    ctx,
    config.batchOfferNote,
    '700',
    isStory ? 24 : 21,
    15,
    bnFont,
    W - 160,
  );
  ctx.font = `700 ${offerSize}px ${bnFont}`;
  ctx.fillText(config.batchOfferNote, W / 2, stripY + highlightsH * 0.78);

  // 5. Dark Teacher & Contact Footer
  const footerY = H - footerH;
  ctx.fillStyle = isDarkTheme ? '#020617' : palette.primary;
  ctx.fillRect(0, footerY, W, footerH);

  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, footerY, W, 6);

  // Left: Teacher Name, Role, Education
  const textAreaW = isStory ? W - padX * 2 : W - padX * 2 - 420;
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accent;
  const tNameSize = fitFontText(
    ctx,
    config.teacherName,
    '700',
    isSquare ? 36 : 42,
    24,
    bnFont,
    textAreaW,
  );
  ctx.font = `700 ${tNameSize}px ${bnFont}`;
  ctx.fillText(config.teacherName, padX, footerY + (isSquare ? 52 : 62));

  ctx.fillStyle = '#e2e8f0';
  const roleFontSize = isSquare ? 19 : 22;
  ctx.font = `500 ${roleFontSize}px ${bnFont}`;
  const roleLines = wrapLines(ctx, config.teacherRole, textAreaW).slice(0, 2);
  roleLines.forEach((line, idx) => {
    ctx.fillText(line, padX, footerY + (isSquare ? 84 : 100) + idx * 28);
  });

  ctx.fillStyle = '#94a3b8';
  const eduStartY = footerY + (isSquare ? 84 : 100) + roleLines.length * 28 + 6;
  ctx.font = `400 ${isSquare ? 17 : 19}px ${bnFont}`;
  const eduLines = wrapLines(ctx, config.teacherEducation, textAreaW).slice(0, 2);
  eduLines.forEach((line, idx) => {
    ctx.fillText(line, padX, eduStartY + idx * 24);
  });

  // Right / Bottom: High-Contrast Contact CTA Box
  const phoneBoxW = isStory ? W - padX * 2 : 380;
  const phoneBoxH = isSquare ? 74 : 84;
  const phoneBoxX = isStory ? padX : W - padX - phoneBoxW;
  const phoneBoxY = isStory ? footerY + 195 : footerY + 40;

  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.roundRect(phoneBoxX, phoneBoxY, phoneBoxW, phoneBoxH, 16);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.textOnAccent;
  ctx.font = `600 18px ${bnFont}`;
  ctx.fillText('ভর্তি ও তথ্যের জন্য কল করুন', phoneBoxX + phoneBoxW / 2, phoneBoxY + 28);

  const phoneText = config.contactPhone;
  const phoneSize = fitFontText(ctx, phoneText, '800', 34, 22, enFont, phoneBoxW - 32);
  ctx.font = `800 ${phoneSize}px ${enFont}`;
  ctx.fillText(phoneText, phoneBoxX + phoneBoxW / 2, phoneBoxY + 66);

  if (config.showQrLinkBadge) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    const badgeY = phoneBoxY + phoneBoxH + 14;
    ctx.beginPath();
    ctx.roundRect(phoneBoxX, badgeY, phoneBoxW, 38, 10);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `600 17px ${bnFont}`;
    ctx.fillText('অনলাইন ক্লাস ও নোটস: জাকারিয়া একাডেমি', phoneBoxX + phoneBoxW / 2, badgeY + 25);
  }

  // Bottom Callout Strip
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  const calloutSize = fitFontText(
    ctx,
    config.footerCallout,
    '500',
    isSquare ? 19 : 21,
    14,
    bnFont,
    W - padX * 2,
  );
  ctx.font = `500 ${calloutSize}px ${bnFont}`;
  ctx.fillText(config.footerCallout, W / 2, H - 24);
}
