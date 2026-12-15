'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn, ArrowLeft, Mail, X, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Logo } from '@/components/ui/Logo';

type Lang = 'en' | 'uz' | 'ru';

const COPY: Record<
  Lang,
  {
    signInPrefix: string;
    continueGoogle: string;
    continueGithub: string;
    orOtp: string;
    emailPlaceholder: string;
    sendCode: string;
    supabaseFooter: string;
    returnHome: string;
    enterEmailErr: string;
    otpTitle: string;
    otpSentTo: string;
    otpCloseAria: string;
    enterSixDigitsErr: string;
    invalidOtpErr: string;
    verifyContinue: string;
    resendIn: (s: number) => string;
    resendCode: string;
  }
> = {
  en: {
    signInPrefix: 'Sign in to',
    continueGoogle: 'Continue with Google',
    continueGithub: 'Continue with GitHub',
    orOtp: 'OR ONE-TIME EMAIL CODE',
    emailPlaceholder: 'researcher@vibestem.com',
    sendCode: 'Send 6-Digit Access Code',
    supabaseFooter: 'Authenticated session via Supabase',
    returnHome: 'Return to home',
    enterEmailErr: 'Please enter your email address',
    otpTitle: 'Enter verification code',
    otpSentTo: 'Sent to',
    otpCloseAria: 'Close verification modal',
    enterSixDigitsErr: 'Enter all 6 digits',
    invalidOtpErr: 'That code is wrong or expired. Try again.',
    verifyContinue: 'Verify & Continue',
    resendIn: (s) => `Resend available in ${s}s`,
    resendCode: 'Resend code',
  },
  uz: {
    signInPrefix: 'Kirish:',
    continueGoogle: 'Google orqali davom etish',
    continueGithub: 'GitHub orqali davom etish',
    orOtp: 'YOKI BIR MARTALIK EMAIL KOD',
    emailPlaceholder: 'tadqiqotchi@vibestem.com',
    sendCode: '6 xonali kirish kodini yuborish',
    supabaseFooter: 'Supabase orqali tasdiqlangan sessiya',
    returnHome: 'Bosh sahifaga qaytish',
    enterEmailErr: 'Iltimos, elektron pochta manzilingizni kiriting',
    otpTitle: 'Tasdiqlash kodini kiriting',
    otpSentTo: 'Yuborildi:',
    otpCloseAria: 'Tasdiqlash oynasini yopish',
    enterSixDigitsErr: 'Barcha 6 ta raqamni kiriting',
    invalidOtpErr: 'Kod noto‘g‘ri yoki muddati o‘tgan. Qayta urinib ko‘ring.',
    verifyContinue: 'Tasdiqlash va davom etish',
    resendIn: (s) => `Qayta yuborish ${s} soniyadan so‘ng`,
    resendCode: 'Kodni qayta yuborish',
  },
  ru: {
    signInPrefix: 'Войти в',
    continueGoogle: 'Продолжить с Google',
    continueGithub: 'Продолжить с GitHub',
    orOtp: 'ИЛИ ОДНОРАЗОВЫЙ КОД НА EMAIL',
    emailPlaceholder: 'researcher@vibestem.com',
    sendCode: 'Отправить 6-значный код',
    supabaseFooter: 'Защищённая сессия через Supabase',
    returnHome: 'На главную',
    enterEmailErr: 'Пожалуйста, введите адрес электронной почты',
    otpTitle: 'Введите код подтверждения',
    otpSentTo: 'Отправлено на',
    otpCloseAria: 'Закрыть окно подтверждения',
    enterSixDigitsErr: 'Введите все 6 цифр',
    invalidOtpErr: 'Код неверный или устарел. Попробуйте снова.',
    verifyContinue: 'Подтвердить и войти',
    resendIn: (s) => `Повторная отправка через ${s} сек.`,
    resendCode: 'Отправить код повторно',
  },
};

function GithubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  width: number;
  opacity: number;
  hue: 'cyan' | 'indigo' | 'ice';
}

function HolographicUniverseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (width === 0 || height === 0) return;
      targetMouseX = (e.clientX / width - 0.5) * 2;
      targetMouseY = (e.clientY / height - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 300 }, (_, i) => {
      const layer = i % 3;
      return {
        x: ((i * 97 + layer * 41) % 1000) / 1000,
        y: ((i * 151 + layer * 59) % 1000) / 1000,
        r: layer === 2 ? 1.65 : layer === 1 ? 1.05 : 0.65,
        layer,
        phase: i * 0.61,
        tint:
          i % 7 === 0
            ? 'rgba(165, 243, 252,'
            : i % 11 === 0
              ? 'rgba(199, 210, 254,'
              : 'rgba(224, 242, 254,',
      };
    });

    const shootingStars: ShootingStar[] = [];
    let nextMeteorTime = 1.1;

    const spawnShootingStar = () => {
      const lane = Math.random();
      let x = 0;
      let y = 0;
      let angleDeg = 28;

      if (lane < 0.42) {
        x = Math.random() * (width * 0.38);
        y = -25;
        angleDeg = 22 + Math.random() * 20;
      } else if (lane < 0.84) {
        x = width * 0.55 + Math.random() * (width * 0.42);
        y = -25;
        angleDeg = 30 + Math.random() * 22;
      } else {
        x = -30;
        y = Math.random() * (height * 0.5);
        angleDeg = 15 + Math.random() * 16;
      }

      const angle = angleDeg * (Math.PI / 180);
      const speed = 260 + Math.random() * 210;
      const hues: ('cyan' | 'indigo' | 'ice')[] = ['ice', 'cyan', 'indigo'];

      shootingStars.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 115 + Math.random() * 150,
        life: 0,
        maxLife: 1.6 + Math.random() * 0.9,
        width: 0.85 + Math.random() * 0.75,
        opacity: 0.25 + Math.random() * 0.22,
        hue: hues[Math.floor(Math.random() * hues.length)],
      });
    };

    const landClusters = [
      { lat: 0.56, lon: -1.78, radLat: 0.22, radLon: 0.36 },
      { lat: 0.42, lon: -1.56, radLat: 0.16, radLon: 0.26 },
      { lat: 0.26, lon: -1.48, radLat: 0.11, radLon: 0.14 },
      { lat: 1.18, lon: -0.74, radLat: 0.14, radLon: 0.24 },
      { lat: -0.14, lon: -1.08, radLat: 0.22, radLon: 0.22 },
      { lat: -0.44, lon: -1.04, radLat: 0.26, radLon: 0.15 },
      { lat: 0.82, lon: 0.24, radLat: 0.16, radLon: 0.32 },
      { lat: 0.68, lon: 0.32, radLat: 0.12, radLon: 0.26 },
      { lat: 0.24, lon: 0.28, radLat: 0.22, radLon: 0.32 },
      { lat: -0.18, lon: 0.42, radLat: 0.28, radLon: 0.21 },
      { lat: 0.86, lon: 1.38, radLat: 0.22, radLon: 0.68 },
      { lat: 0.56, lon: 1.48, radLat: 0.24, radLon: 0.52 },
      { lat: 0.32, lon: 1.36, radLat: 0.18, radLon: 0.26 },
      { lat: 0.14, lon: 1.84, radLat: 0.14, radLon: 0.24 },
      { lat: -0.44, lon: 2.34, radLat: 0.16, radLon: 0.24 },
    ];

    const telemetryNodes = [
      { lat: 0.65, lon: -1.35, accent: false, pulseOffset: 0.2 },
      { lat: 0.58, lon: -2.13, accent: true, pulseOffset: 1.1 },
      { lat: 0.81, lon: 0.11, accent: false, pulseOffset: 2.0 },
      { lat: 0.9, lon: -0.02, accent: false, pulseOffset: 2.8 },
      { lat: 0.62, lon: 2.44, accent: true, pulseOffset: 3.5 },
      { lat: 0.02, lon: 1.81, accent: false, pulseOffset: 4.2 },
      { lat: 0.72, lon: 1.21, accent: true, pulseOffset: 4.9 },
      { lat: -0.59, lon: 2.64, accent: false, pulseOffset: 5.6 },
      { lat: -0.41, lon: -0.81, accent: false, pulseOffset: 6.3 },
      { lat: 0.52, lon: 0.54, accent: true, pulseOffset: 7.0 },
      { lat: 0.34, lon: 1.35, accent: false, pulseOffset: 7.7 },
      { lat: 0.96, lon: 0.65, accent: false, pulseOffset: 8.4 },
    ];

    const orbitalLinks: [number, number][] = [
      [0, 2],
      [1, 4],
      [2, 6],
      [6, 4],
      [5, 7],
      [0, 1],
      [3, 9],
      [9, 10],
    ];

    const project3D = (
      lat: number,
      lon: number,
      radius: number,
      rotationY: number,
      tiltX: number,
      rollZ: number,
      cx: number,
      cy: number
    ) => {
      const cosLat = Math.cos(lat);
      const x0 = radius * cosLat * Math.cos(lon + rotationY);
      const y0 = radius * Math.sin(lat);
      const z0 = radius * cosLat * Math.sin(lon + rotationY);

      const cosT = Math.cos(tiltX);
      const sinT = Math.sin(tiltX);
      const y1 = y0 * cosT - z0 * sinT;
      const z1 = y0 * sinT + z0 * cosT;

      const cosR = Math.cos(rollZ);
      const sinR = Math.sin(rollZ);
      const x2 = x0 * cosR - y1 * sinR;
      const y2 = x0 * sinR + y1 * cosR;

      return { x: cx + x2, y: cy + y2, z: z1 };
    };

    const isLand = (lat: number, lon: number) => {
      return landClusters.some((c) => {
        const dLat = (lat - c.lat) / c.radLat;
        let dLon = lon - c.lon;
        while (dLon > Math.PI) dLon -= Math.PI * 2;
        while (dLon < -Math.PI) dLon += Math.PI * 2;
        const nLon = dLon / c.radLon;
        return dLat * dLat + nLon * nLon < 1;
      });
    };

    let lastTime = performance.now();
    const startTime = lastTime;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;
      const elapsed = prefersReduced ? 0 : (now - startTime) * 0.001;
      const introProgress = prefersReduced ? 1 : Math.min(1, elapsed / 0.95);
      const easedIntro = 1 - Math.pow(1 - introProgress, 3);

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.035;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.035;

      ctx.clearRect(0, 0, width, height);

      const nebulaGrad = ctx.createRadialGradient(
        width * 0.5 + smoothMouseX * 22,
        height * 0.5 + smoothMouseY * 22,
        width * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.82
      );
      nebulaGrad.addColorStop(0, `rgba(34, 211, 238, ${(0.17 * easedIntro).toFixed(3)})`);
      nebulaGrad.addColorStop(0.35, `rgba(14, 116, 144, ${(0.08 * easedIntro).toFixed(3)})`);
      nebulaGrad.addColorStop(0.68, `rgba(55, 48, 163, ${(0.06 * easedIntro).toFixed(3)})`);
      nebulaGrad.addColorStop(1, 'rgba(1, 3, 10, 0)');
      ctx.fillStyle = nebulaGrad;
      ctx.fillRect(0, 0, width, height);

      const leftFlankGrad = ctx.createRadialGradient(
        width * 0.14 + smoothMouseX * 14,
        height * 0.5 + smoothMouseY * 10,
        10,
        width * 0.14,
        height * 0.5,
        width * 0.34
      );
      leftFlankGrad.addColorStop(0, `rgba(56, 189, 248, ${(0.08 * easedIntro).toFixed(3)})`);
      leftFlankGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = leftFlankGrad;
      ctx.fillRect(0, 0, width * 0.45, height);

      const rightFlankGrad = ctx.createRadialGradient(
        width * 0.86 + smoothMouseX * 14,
        height * 0.5 + smoothMouseY * 10,
        10,
        width * 0.86,
        height * 0.5,
        width * 0.34
      );
      rightFlankGrad.addColorStop(0, `rgba(129, 140, 248, ${(0.08 * easedIntro).toFixed(3)})`);
      rightFlankGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = rightFlankGrad;
      ctx.fillRect(width * 0.55, 0, width * 0.45, height);

      for (const s of stars) {
        const parallax = (s.layer + 1) * 6;
        const sx = (s.x * width + smoothMouseX * parallax + width) % width;
        const sy = (s.y * height + smoothMouseY * parallax + height) % height;
        const twinkle = 0.35 + 0.65 * Math.sin(elapsed * (0.7 + s.layer * 0.25) + s.phase);
        ctx.fillStyle = `${s.tint} ${(twinkle * (0.45 + s.layer * 0.2) * easedIntro).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        if (elapsed >= nextMeteorTime) {
          spawnShootingStar();
          nextMeteorTime = elapsed + 2.8 + Math.random() * 3.6;
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const m = shootingStars[i];
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;

          if (m.life >= m.maxLife) {
            shootingStars.splice(i, 1);
            continue;
          }

          const progress = m.life / m.maxLife;
          const fade = Math.sin(progress * Math.PI);
          const alpha = m.opacity * fade * easedIntro;
          const mag = Math.hypot(m.vx, m.vy) || 1;
          const tailX = m.x - (m.vx / mag) * m.length;
          const tailY = m.y - (m.vy / mag) * m.length;

          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          if (m.hue === 'indigo') {
            grad.addColorStop(0, `rgba(224, 231, 255, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.35, `rgba(129, 140, 248, ${(alpha * 0.5).toFixed(3)})`);
          } else if (m.hue === 'cyan') {
            grad.addColorStop(0, `rgba(207, 250, 254, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.35, `rgba(34, 211, 238, ${(alpha * 0.55).toFixed(3)})`);
          } else {
            grad.addColorStop(0, `rgba(240, 249, 255, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.35, `rgba(125, 211, 252, ${(alpha * 0.5).toFixed(3)})`);
          }
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = m.width;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 1.2).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.width * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const cx = width * 0.5 - smoothMouseX * 10;
      const cy = height * 0.5 - smoothMouseY * 10;
      const baseDim = Math.min(width, height);
      const targetRadius = width >= 900 ? Math.max(baseDim * 0.56, width * 0.31) : baseDim * 0.52;
      const radius = targetRadius * (0.94 + 0.06 * easedIntro);
      const rotY = elapsed * 0.035;
      const tiltX = -0.24 + smoothMouseY * 0.04;
      const rollZ = -0.1 + smoothMouseX * 0.03;

      ctx.save();
      ctx.globalAlpha = easedIntro;

      if (!prefersReduced) {
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          const cycle = (elapsed * 0.055 + rIdx / 3) % 1;
          const rippleR = radius * (1.03 + cycle * 0.52);
          const rippleAlpha = (1 - cycle) * 0.14;
          ctx.strokeStyle = `rgba(103, 232, 249, ${rippleAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, rippleR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      const haloGrad = ctx.createRadialGradient(cx, cy, radius * 0.86, cx, cy, radius * 1.44);
      haloGrad.addColorStop(0, 'rgba(34, 211, 238, 0.3)');
      haloGrad.addColorStop(0.36, 'rgba(14, 165, 233, 0.15)');
      haloGrad.addColorStop(0.7, 'rgba(99, 102, 241, 0.07)');
      haloGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.44, 0, Math.PI * 2);
      ctx.fill();

      const bodyGrad = ctx.createRadialGradient(
        cx - radius * 0.35,
        cy - radius * 0.35,
        radius * 0.06,
        cx,
        cy,
        radius
      );
      bodyGrad.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
      bodyGrad.addColorStop(0.5, 'rgba(8, 42, 88, 0.46)');
      bodyGrad.addColorStop(0.85, 'rgba(3, 15, 38, 0.72)');
      bodyGrad.addColorStop(1, 'rgba(34, 211, 238, 0.56)');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      for (let latDeg = -75; latDeg <= 75; latDeg += 15) {
        const lat = (latDeg * Math.PI) / 180;
        const isEquator = latDeg === 0;
        ctx.strokeStyle = isEquator ? 'rgba(103, 232, 249, 0.58)' : 'rgba(56, 189, 248, 0.19)';
        ctx.lineWidth = isEquator ? 1.6 : 0.85;
        ctx.beginPath();
        let started = false;
        for (let lonDeg = -180; lonDeg <= 180; lonDeg += 5) {
          const lon = (lonDeg * Math.PI) / 180;
          const pt = project3D(lat, lon, radius, rotY, tiltX, rollZ, cx, cy);
          if (pt.z >= -radius * 0.04) {
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      for (let lonDeg = -180; lonDeg < 180; lonDeg += 20) {
        const lon = (lonDeg * Math.PI) / 180;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.19)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        let started = false;
        for (let latDeg = -90; latDeg <= 90; latDeg += 5) {
          const lat = (latDeg * Math.PI) / 180;
          const pt = project3D(lat, lon, radius, rotY, tiltX, rollZ, cx, cy);
          if (pt.z >= -radius * 0.04) {
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      for (let latDeg = -72; latDeg <= 72; latDeg += 3.2) {
        const lat = (latDeg * Math.PI) / 180;
        const stepLon = Math.max(3.2, Math.round(3.2 / Math.max(0.28, Math.cos(lat))));
        for (let lonDeg = -180; lonDeg < 180; lonDeg += stepLon) {
          const lon = (lonDeg * Math.PI) / 180;
          if (!isLand(lat, lon)) continue;
          const pt = project3D(lat, lon, radius, rotY, tiltX, rollZ, cx, cy);
          if (pt.z > 0) {
            const depthAlpha = Math.min(1, pt.z / radius + 0.3);
            ctx.fillStyle = `rgba(125, 211, 252, ${(depthAlpha * 0.72).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.55, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const projectedNodes = telemetryNodes.map((n) => ({
        ...n,
        pt: project3D(n.lat, n.lon, radius, rotY, tiltX, rollZ, cx, cy),
      }));

      for (const [idxA, idxB] of orbitalLinks) {
        const a = projectedNodes[idxA]?.pt;
        const b = projectedNodes[idxB]?.pt;
        if (!a || !b || a.z <= 0 || b.z <= 0) continue;

        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5;
        const dx = midX - cx;
        const dy = midY - cy;
        const ctrlX = cx + dx * 1.24;
        const ctrlY = cy + dy * 1.24;

        ctx.strokeStyle = 'rgba(103, 232, 249, 0.32)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(ctrlX, ctrlY, b.x, b.y);
        ctx.stroke();
      }

      const scanY = cy - radius + (((elapsed * 26) % (radius * 2 + 80)) - 40);
      const scanGrad = ctx.createLinearGradient(0, scanY - 24, 0, scanY + 24);
      scanGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      scanGrad.addColorStop(0.5, 'rgba(103, 232, 249, 0.2)');
      scanGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(cx - radius, scanY - 24, radius * 2, 48);

      ctx.restore();

      const drawOrbit = (
        scale: number,
        incX: number,
        incZ: number,
        spin: number,
        color: string,
        dash: number[],
        satelliteAngles: number[]
      ) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(incZ);
        ctx.scale(1, Math.cos(incX));
        ctx.rotate(spin);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.arc(0, 0, radius * scale, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([]);
        for (const satAngle of satelliteAngles) {
          const sx = Math.cos(satAngle) * radius * scale;
          const sy = Math.sin(satAngle) * radius * scale;
          ctx.fillStyle = '#f0f9ff';
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx, sy, 6.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      };

      drawOrbit(1.14, 1.18, -0.22, elapsed * 0.075, 'rgba(56, 189, 248, 0.46)', [10, 7], [0, Math.PI]);
      drawOrbit(1.26, 1.04, 0.32, -elapsed * 0.05, 'rgba(129, 140, 248, 0.34)', [], [Math.PI * 0.45]);
      drawOrbit(1.39, 1.25, -0.38, elapsed * 0.03, 'rgba(34, 211, 238, 0.2)', [3, 10], []);

      for (const node of projectedNodes) {
        const pt = node.pt;
        if (pt.z > radius * 0.08) {
          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.4 + node.pulseOffset);
          ctx.fillStyle = node.accent
            ? `rgba(163, 230, 53, ${(0.75 + pulse * 0.25).toFixed(3)})`
            : `rgba(103, 232, 249, ${(0.75 + pulse * 0.25).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = node.accent
            ? `rgba(163, 230, 53, ${((1 - pulse) * 0.65).toFixed(3)})`
            : `rgba(56, 189, 248, ${((1 - pulse) * 0.65).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4.8 + pulse * 9, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();

      if (!prefersReduced) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="earth-canvas" aria-hidden="true" />;
}

export default function LoginPage() {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [error, setError] = useState('');
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const t = COPY[language] ?? COPY.en;

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) router.push('/app/dashboard');
    };
    checkUser();
  }, [router]);

  useEffect(() => {
    if (!showOtp || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [showOtp, secondsLeft]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleGithubLogin = async () => {
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email) {
      setError(t.enterEmailErr);
      return;
    }
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setCode(['', '', '', '', '', '']);
      setOtpError('');
      setSecondsLeft(60);
      setShowOtp(true);
      setLoading(false);
      setTimeout(() => inputs.current[0]?.focus(), 50);
    }
  };

  const onDigit = (i: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[i] = digit;
    setCode(next);
    if (digit && i < 5) inputs.current[i + 1]?.focus();
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('');
    if (digits.length) {
      const next = ['', '', '', '', '', ''];
      digits.forEach((d, idx) => (next[idx] = d));
      setCode(next);
      inputs.current[Math.min(digits.length, 5)]?.focus();
    }
  };

  const verifyCode = async () => {
    const token = code.join('');
    if (token.length !== 6) {
      setOtpError(t.enterSixDigitsErr);
      return;
    }
    setLoading(true);
    setOtpError('');
    const supabase = createClient();
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    if (error || !data.session) {
      setOtpError(t.invalidOtpErr);
      setLoading(false);
    } else {
      router.push('/app/dashboard');
    }
  };

  return (
    <div className="stem-login-root">
      <style>{`
        .stem-login-root {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(ellipse 85% 65% at 50% 50%, #051229 0%, #020714 58%, #010206 100%);
          color: #f8fafc;
          animation: portalFadeIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes portalFadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .earth-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          pointer-events: none;
        }
        .vignette-layer {
          position: fixed;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background: radial-gradient(circle at 50% 50%, transparent 45%, rgba(1, 3, 10, 0.72) 100%);
        }

        /* ===== CENTERED VIP OPTICAL GLASS PRISM ===== */
        .console-stage {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 416px;
          padding: 24px 18px;
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: consoleArrive 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes consoleArrive {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.975);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .console-card {
          --mx: 50%;
          --my: 25%;
          position: relative;
          width: 100%;
          border-radius: 24px;
          padding: 32px 26px 24px;
          background: linear-gradient(
            155deg,
            rgba(10, 24, 52, 0.22) 0%,
            rgba(4, 12, 28, 0.3) 55%,
            rgba(8, 20, 44, 0.24) 100%
          );
          border: 1px solid rgba(186, 230, 253, 0.26);
          box-shadow:
            0 32px 90px rgba(0, 0, 0, 0.62),
            0 0 0 1px rgba(255, 255, 255, 0.07) inset,
            0 1px 0 0 rgba(255, 255, 255, 0.38) inset,
            0 -1px 0 0 rgba(56, 189, 248, 0.25) inset,
            0 0 60px rgba(34, 211, 238, 0.14);
          backdrop-filter: blur(10px) saturate(170%) brightness(1.08);
          -webkit-backdrop-filter: blur(10px) saturate(170%) brightness(1.08);
          overflow: hidden;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .console-card:hover {
          border-color: rgba(125, 211, 252, 0.42);
          box-shadow:
            0 36px 100px rgba(0, 0, 0, 0.68),
            0 0 0 1px rgba(255, 255, 255, 0.1) inset,
            0 1px 0 0 rgba(255, 255, 255, 0.46) inset,
            0 -1px 0 0 rgba(56, 189, 248, 0.34) inset,
            0 0 75px rgba(34, 211, 238, 0.2);
        }
        .console-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 10%;
          right: 10%;
          height: 1.5px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(103, 232, 249, 0.9),
            rgba(129, 140, 248, 0.75),
            transparent
          );
          animation: beamSweep 1.2s cubic-bezier(0.22, 1, 0.36, 1) both;
          z-index: 3;
          pointer-events: none;
        }
        @keyframes beamSweep {
          0% {
            opacity: 0;
            transform: scaleX(0.25);
          }
          60% {
            opacity: 1;
          }
          100% {
            opacity: 0.85;
            transform: scaleX(1);
          }
        }
        .console-card::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: radial-gradient(
            340px circle at var(--mx) var(--my),
            rgba(186, 230, 253, 0.16),
            rgba(56, 189, 248, 0.05) 45%,
            transparent 75%
          );
          pointer-events: none;
          z-index: 0;
        }
        .console-inner {
          position: relative;
          z-index: 1;
        }

        .prism-tick {
          position: absolute;
          width: 14px;
          height: 14px;
          pointer-events: none;
          z-index: 2;
          opacity: 0.8;
        }
        .prism-tick-tl {
          top: 10px;
          left: 10px;
          border-top: 1.5px solid rgba(125, 211, 252, 0.75);
          border-left: 1.5px solid rgba(125, 211, 252, 0.75);
          border-top-left-radius: 6px;
        }
        .prism-tick-tr {
          top: 10px;
          right: 10px;
          border-top: 1.5px solid rgba(125, 211, 252, 0.75);
          border-right: 1.5px solid rgba(125, 211, 252, 0.75);
          border-top-right-radius: 6px;
        }
        .prism-tick-bl {
          bottom: 10px;
          left: 10px;
          border-bottom: 1.5px solid rgba(125, 211, 252, 0.75);
          border-left: 1.5px solid rgba(125, 211, 252, 0.75);
          border-bottom-left-radius: 6px;
        }
        .prism-tick-br {
          bottom: 10px;
          right: 10px;
          border-bottom: 1.5px solid rgba(125, 211, 252, 0.75);
          border-right: 1.5px solid rgba(125, 211, 252, 0.75);
          border-bottom-right-radius: 6px;
        }

        .console-brand {
          display: flex;
          justify-content: center;
          margin-bottom: 14px;
          filter: drop-shadow(0 0 18px rgba(56, 189, 248, 0.5));
        }
        .console-title {
          font-size: 25px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: #ffffff;
          text-align: center;
          line-height: 1.2;
          text-shadow: 0 2px 18px rgba(2, 8, 23, 0.9);
        }
        .console-title span {
          background: linear-gradient(95deg, #f0f9ff 0%, #67e8f9 48%, #818cf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .console-form {
          margin-top: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .btn-prism {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 12px 16px;
          border-radius: 13px;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.015em;
          cursor: pointer;
          overflow: hidden;
          transition:
            transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.25s ease,
            background 0.25s ease,
            border-color 0.25s ease;
          font-family: inherit;
        }
        .btn-prism:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .btn-prism::after {
          content: '';
          position: absolute;
          top: 0;
          left: -120%;
          width: 75%;
          height: 100%;
          background: linear-gradient(
            110deg,
            transparent 0%,
            rgba(255, 255, 255, 0.34) 50%,
            transparent 100%
          );
          transform: skewX(-20deg);
          transition: left 0.65s ease;
          pointer-events: none;
        }
        .btn-prism:hover:not(:disabled)::after {
          left: 145%;
        }

        .btn-prism-primary {
          color: #02101d;
          background: linear-gradient(135deg, #bae6fd 0%, #38bdf8 48%, #0284c7 100%);
          border: 1px solid rgba(240, 249, 255, 0.72);
          box-shadow:
            0 10px 28px -6px rgba(14, 165, 233, 0.62),
            0 1px 0 rgba(255, 255, 255, 0.78) inset;
        }
        .btn-prism-primary:hover:not(:disabled) {
          transform: translateY(-1.5px);
          box-shadow:
            0 16px 34px -6px rgba(56, 189, 248, 0.8),
            0 1px 0 rgba(255, 255, 255, 0.88) inset;
          filter: brightness(1.05);
        }
        .btn-prism-primary:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-prism-secondary {
          color: #f1f5f9;
          background: rgba(8, 18, 38, 0.34);
          border: 1px solid rgba(186, 230, 253, 0.24);
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.16) inset,
            0 8px 20px -10px rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(8px);
        }
        .btn-prism-secondary:hover:not(:disabled) {
          transform: translateY(-1.5px);
          color: #ffffff;
          background: rgba(14, 30, 62, 0.5);
          border-color: rgba(103, 232, 249, 0.52);
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.22) inset,
            0 10px 24px -8px rgba(34, 211, 238, 0.35);
        }

        .divider-row {
          position: relative;
          margin: 4px 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .divider-row::before,
        .divider-row::after {
          content: '';
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(186, 230, 253, 0.26), transparent);
        }
        .divider-row span {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 9px;
          letter-spacing: 1.4px;
          color: rgba(224, 242, 254, 0.72);
          text-shadow: 0 1px 6px rgba(2, 6, 23, 0.9);
          text-align: center;
        }

        .input-wrap {
          position: relative;
        }
        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(125, 211, 252, 0.88);
          pointer-events: none;
        }
        .input-prism {
          width: 100%;
          padding: 12px 14px 12px 42px;
          border-radius: 13px;
          background: rgba(3, 10, 24, 0.38);
          border: 1px solid rgba(186, 230, 253, 0.24);
          box-shadow: 0 1px 0 rgba(255, 255, 255, 0.1) inset;
          color: #ffffff;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }
        .input-prism::placeholder {
          color: rgba(186, 230, 253, 0.48);
        }
        .input-prism:focus {
          border-color: #67e8f9;
          background: rgba(5, 15, 36, 0.58);
          box-shadow:
            0 0 0 3px rgba(34, 211, 238, 0.22),
            0 1px 0 rgba(255, 255, 255, 0.16) inset;
        }

        .btn-prism-submit {
          color: #f0f9ff;
          background: linear-gradient(
            135deg,
            rgba(14, 165, 233, 0.34) 0%,
            rgba(99, 102, 241, 0.34) 100%
          );
          border: 1px solid rgba(103, 232, 249, 0.5);
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.24) inset,
            0 8px 22px -8px rgba(14, 165, 233, 0.38);
        }
        .btn-prism-submit:hover:not(:disabled) {
          transform: translateY(-1.5px);
          background: linear-gradient(
            135deg,
            rgba(14, 165, 233, 0.5) 0%,
            rgba(99, 102, 241, 0.5) 100%
          );
          border-color: #a5f3fc;
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.32) inset,
            0 12px 28px -8px rgba(34, 211, 238, 0.54);
        }

        .err-box {
          border-radius: 11px;
          padding: 9px 12px;
          background: rgba(239, 68, 68, 0.18);
          border: 1px solid rgba(248, 113, 113, 0.45);
          color: #fecaca;
          font-size: 12.5px;
          backdrop-filter: blur(8px);
        }
        .console-footer-meta {
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid rgba(186, 230, 253, 0.16);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 11px;
          letter-spacing: 0.02em;
          color: rgba(224, 242, 254, 0.72);
          text-shadow: 0 1px 6px rgba(2, 6, 23, 0.9);
        }

        .root-return-wrap {
          margin-top: 14px;
          text-align: center;
          animation: consoleArrive 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .root-return-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 16px;
          border-radius: 999px;
          background: rgba(8, 20, 44, 0.28);
          border: 1px solid rgba(186, 230, 253, 0.24);
          box-shadow: 0 1px 0 rgba(255, 255, 255, 0.18) inset;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          color: rgba(224, 242, 254, 0.9);
          font-size: 12.5px;
          text-decoration: none;
          transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
        }
        .root-return-link:hover {
          color: #ffffff;
          transform: translateY(-1px);
          border-color: rgba(103, 232, 249, 0.55);
          background: rgba(14, 34, 72, 0.46);
        }

        .spinner-ring {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: currentColor;
          border-radius: 50%;
          animation: spinAnim 0.75s linear infinite;
        }
        @keyframes spinAnim {
          to { transform: rotate(360deg); }
        }

        .otp-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(2, 6, 17, 0.72);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          animation: portalFadeIn 0.25s ease both;
        }
        .otp-card {
          position: relative;
          width: 100%;
          max-width: 386px;
          border-radius: 24px;
          padding: 28px 24px;
          background: linear-gradient(
            155deg,
            rgba(10, 24, 52, 0.48) 0%,
            rgba(4, 12, 28, 0.62) 100%
          );
          border: 1px solid rgba(186, 230, 253, 0.32);
          box-shadow:
            0 28px 80px rgba(0, 0, 0, 0.78),
            0 1px 0 rgba(255, 255, 255, 0.3) inset,
            0 0 50px rgba(34, 211, 238, 0.2);
          backdrop-filter: blur(14px) saturate(165%);
          -webkit-backdrop-filter: blur(14px) saturate(165%);
          animation: consoleArrive 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .otp-inputs {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          margin: 20px 0;
        }
        .otp-digit {
          width: 46px;
          height: 54px;
          text-align: center;
          font-size: 22px;
          font-weight: 700;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          color: #67e8f9;
          background: rgba(3, 10, 24, 0.5);
          border: 1px solid rgba(186, 230, 253, 0.28);
          border-radius: 12px;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .otp-digit:focus {
          border-color: #67e8f9;
          box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.22);
        }
        .otp-close {
          color: rgba(186, 230, 253, 0.75);
          cursor: pointer;
          background: none;
          border: none;
          padding: 4px;
          border-radius: 8px;
          transition: color 0.2s ease, background 0.2s ease;
        }
        .otp-close:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.1);
        }
        .otp-resend {
          margin-top: 14px;
          text-align: center;
          font-size: 12.5px;
          color: rgba(186, 230, 253, 0.75);
        }
        .otp-resend button {
          color: #67e8f9;
          background: none;
          border: none;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          font-size: 12.5px;
        }
        .otp-resend button:hover {
          text-decoration: underline;
        }

        @media (prefers-reduced-motion: reduce) {
          .stem-login-root,
          .console-stage,
          .root-return-wrap,
          .console-card::before,
          .otp-backdrop,
          .otp-card {
            animation: none !important;
          }
        }

        @media (max-width: 480px) {
          .console-card { padding: 26px 20px 22px; border-radius: 20px; }
          .otp-digit { width: 40px; height: 48px; font-size: 19px; }
        }
      `}</style>

      <HolographicUniverseCanvas />
      <div className="vignette-layer" />

      <main className="console-stage">
        <div
          ref={cardRef}
          className="console-card"
          onPointerMove={handleCardPointerMove}
        >
          <span className="prism-tick prism-tick-tl" aria-hidden="true" />
          <span className="prism-tick prism-tick-tr" aria-hidden="true" />
          <span className="prism-tick prism-tick-bl" aria-hidden="true" />
          <span className="prism-tick prism-tick-br" aria-hidden="true" />

          <div className="console-inner">
            <div className="console-brand">
              <Logo size={46} />
            </div>

            <h1 className="console-title">
              {t.signInPrefix} <span>VIBESTEM</span>
            </h1>

            <form className="console-form" onSubmit={sendCode}>
              <button
                type="button"
                className="btn-prism btn-prism-primary"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                {loading ? <span className="spinner-ring" /> : <LogIn size={18} />}
                {t.continueGoogle}
              </button>

              <button
                type="button"
                className="btn-prism btn-prism-secondary"
                onClick={handleGithubLogin}
                disabled={loading}
              >
                <GithubIcon size={18} />
                {t.continueGithub}
              </button>

              <div className="divider-row">
                <span>{t.orOtp}</span>
              </div>

              <div className="input-wrap">
                <Mail className="input-icon" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="input-prism"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className="btn-prism btn-prism-submit"
                disabled={loading}
              >
                {loading ? <span className="spinner-ring" /> : <Mail size={18} />}
                {t.sendCode}
              </button>

              {error && <div className="err-box">{error}</div>}
            </form>

            <div className="console-footer-meta">
              <ShieldCheck size={14} />
              <span>{t.supabaseFooter}</span>
            </div>
          </div>
        </div>

        <div className="root-return-wrap">
          <Link href="/" className="root-return-link">
            <ArrowLeft size={14} /> {t.returnHome}
          </Link>
        </div>
      </main>

      {showOtp && (
        <div className="otp-backdrop">
          <div className="otp-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 19, fontWeight: 700, color: '#f8fafc' }}>{t.otpTitle}</h2>
                <p style={{ fontSize: 12.5, color: 'rgba(186, 230, 253, 0.82)', marginTop: 4 }}>
                  {t.otpSentTo} <strong style={{ color: '#ffffff', fontWeight: 600 }}>{email}</strong>
                </p>
              </div>
              <button
                type="button"
                className="otp-close"
                onClick={() => setShowOtp(false)}
                aria-label={t.otpCloseAria}
              >
                <X size={20} />
              </button>
            </div>

            <div className="otp-inputs">
              {code.map((c, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputs.current[i] = el;
                  }}
                  value={c}
                  onChange={(e) => onDigit(i, e.target.value)}
                  onKeyDown={(e) => onKey(i, e)}
                  onPaste={i === 0 ? onPaste : undefined}
                  inputMode="numeric"
                  maxLength={1}
                  className="otp-digit"
                />
              ))}
            </div>

            {otpError && (
              <div className="err-box" style={{ marginBottom: 12 }}>
                {otpError}
              </div>
            )}

            <button
              type="button"
              className="btn-prism btn-prism-primary"
              onClick={verifyCode}
              disabled={loading}
            >
              {loading ? <span className="spinner-ring" /> : <LogIn size={18} />}
              {t.verifyContinue}
            </button>

            <div className="otp-resend">
              {secondsLeft > 0 ? (
                <span>{t.resendIn(secondsLeft)}</span>
              ) : (
                <button type="button" onClick={() => sendCode()}>
                  {t.resendCode}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}