/* Decorative SVGs for the confirmed Noel interior theme. */
(function (win, doc) {
  'use strict';
  if (!win || !doc) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DECORATION = '[data-ni-el="1"]';
  const HAT_HOST = 'data-ni-hat-host';

  const sharedArtwork = `
      <defs>
        <linearGradient id="ni-gold" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="#fff2b8"/><stop offset=".55" stop-color="#f3ce78"/><stop offset="1" stop-color="#ba7c2d"/>
        </linearGradient>
        <linearGradient id="ni-fur" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="#fff"/><stop offset=".62" stop-color="#fffdf6"/><stop offset="1" stop-color="#e8d7cb"/>
        </linearGradient>
        <radialGradient id="ni-halo">
          <stop stop-color="#fff4d1"/><stop offset=".47" stop-color="#f2ce87" stop-opacity=".55"/>
          <stop offset="1" stop-color="#f6e2ba" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="ni-bokeh">
          <stop stop-color="#fff5d2" stop-opacity=".82"/>
          <stop offset=".55" stop-color="#ffe1a4" stop-opacity=".38"/>
          <stop offset="1" stop-color="#f8c674" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="ni-cap" x2="0" y2="1">
          <stop stop-color="#fff"/><stop offset="1" stop-color="#f9ebe4"/>
        </linearGradient>
        <linearGradient id="ni-drift" x2="0" y2="1">
          <stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff9f5" stop-opacity=".79"/>
        </linearGradient>
        <linearGradient id="ni-fir" x2="1" y2="1">
          <stop stop-color="#659b81"/><stop offset=".55" stop-color="#408168"/><stop offset="1" stop-color="#27624f"/>
        </linearGradient>
        <linearGradient id="ni-hat-velvet" x2=".9" y2="1">
          <stop stop-color="#BD2836"/>
          <stop offset=".45" stop-color="#A7202E"/>
          <stop offset="1" stop-color="#8B1825"/>
        </linearGradient>
        <radialGradient id="ni-ruby-bokeh">
          <stop stop-color="#f7b0b5" stop-opacity=".82"/>
          <stop offset=".4" stop-color="#e47d8b" stop-opacity=".37"/>
          <stop offset="1" stop-color="#c42534" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="ni-bauble-red" cx=".32" cy=".27" r=".76">
          <stop stop-color="#ef7c83"/>
          <stop offset=".52" stop-color="#c42534"/>
          <stop offset="1" stop-color="#78131d"/>
        </radialGradient>
      </defs>
      <symbol id="ni-star" viewBox="0 0 20 20">
        <path d="m10 1.2 2.6 5.4 6 .9-4.3 4.2 1 6-5.3-2.9-5.3 2.9 1-6L1.4 7.5l6-.9Z" fill="url(#ni-gold)" stroke="#c79541" stroke-width=".52" stroke-linejoin="round"/>
        <path d="M10 2.6V10L3.1 7.9l4.7-.7ZM10 10l4.9 6.2-4.9-2.6-4.5 2.5Z" fill="#fff4c7" opacity=".74"/>
      </symbol>
      <symbol id="ni-crystal" viewBox="0 0 24 24">
        <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.2">
          <path d="M12 1v22m9.5-16.5-19 11m0-11 19 11M9 3.8l3 3 3-3m-6 16.4 3-3 3 3M3.4 10.5l4.1-1.1L6.4 5.3m11.2 13.4-1.1-4.1 4.1-1.1M3.4 13.5l4.1 1.1-1.1 4.1m11.2-13.4-1.1 4.1 4.1 1.1"/>
        </g>
      </symbol>
      <symbol id="ni-spark" viewBox="0 0 14 14">
        <path d="M7 0c.9 4.3 2.7 6.1 7 7-4.3.9-6.1 2.7-7 7C6.1 9.7 4.3 7.9 0 7 4.3 6.1 6.1 4.3 7 0Z" fill="currentColor"/>
      </symbol>
      <symbol id="ni-santa-hat" viewBox="0 0 48 32">
        <g transform="translate(2.2 0) scale(.92 1)">
          <path d="M4 20.3c2.3-3.1 3.1-8.7 8.5-13.7 4.1-3.8 9.6-4.5 14.9-2.6 6.2 2.3 10.1 6.2 15.8 10.3l-3.3 6.5c-4.8-.6-8.8-3.9-11.9-6.1.8 3 1.7 4.8 2 7-7.5 2.3-17.6 1.8-26-1.4Z" fill="url(#ni-hat-velvet)" stroke="#8b1926" stroke-width=".85" stroke-linejoin="round"/>
          <path d="M8.4 17.4c1.3-4.1 3.9-8.3 8-10.4 3.7-1.9 8.3-1.7 12 .2-3.8-.8-7.7-.4-10.8 1.7-3.5 2.3-5.2 5.7-6.1 8.9Z" fill="#f67d81" opacity=".52"/>
          <path d="M24.7 11.9c2.5.1 5.1 1.9 7.5 3.9l-4.2-1.1c.8 2.7 1.5 4.4 1.7 6.7l-4.5.2c1.1-3.3 1-6.8-.5-9.7Z" fill="#751421" opacity=".61"/>
          <path d="M6 17.8c2.6-.6 4.4-.2 6.4.1 2.1-.5 4.6-.4 6.5.4 2.4-.1 4.1.5 6.3 1.1 3 .1 5.3 1.1 6.9 2.5 1.4 1.2 1.3 3.4-.4 3.9-1.9.5-4.3-.4-6.3-.7-3.1-.5-5.2-.7-7.7-.7-2.3-.4-4.6-.4-6.9-.4-2.4-.2-5 .6-6.8-.3-1.5-.4-2.4-1.8-2.1-3.3.1-1.4 1.7-2.4 4.1-2.6Z" fill="url(#ni-fur)" stroke="#d7bcb7" stroke-width=".65"/>
          <path d="M4.7 20.6c3-.8 6.5-.7 9.4-.3m3.1.3c4.8.5 9.2 1 12.5 2.5" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".96"/>
          <g transform="translate(0 2.34) scale(1 .88)">
            <path d="M39.1 14.9c1-.8 2.3-1 3.4-.5 1.3-.2 2.5.4 3 1.5 1.2.5 1.8 1.7 1.5 2.9.6 1.1.4 2.5-.6 3.3-.3 1.4-1.5 2.2-2.8 2.2-.9.7-2.3.8-3.4.1-1.3-.1-2.4-.9-2.7-2.1-1-.8-1.3-2.1-.8-3.2-.2-1.2.3-2.3 1.4-3 .1-.6.5-1 1-1.2Z" fill="url(#ni-fur)" stroke="#d7bcb7" stroke-width=".65"/>
            <path d="M38.3 18.2c.7-1.2 2-1.9 3.6-1.9" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/>
          </g>
        </g>
      </symbol>
      <symbol id="ni-gift" viewBox="0 0 66 53">
        <path d="M5 19 42 20v26L5 43Z" fill="var(--gift-face, #ae2538)" stroke="var(--gift-edge, #962432)" stroke-width=".7" stroke-linejoin="round"/>
        <path d="m42 20 18-5v25l-18 6Z" fill="var(--gift-side, #841a2b)" stroke="var(--gift-edge, #962432)" stroke-width=".7" stroke-linejoin="round"/>
        <path d="m3 16 18-7 41 3-19 7Z" fill="var(--gift-top, #dd6972)" stroke="var(--gift-edge, #962432)" stroke-width=".7" stroke-linejoin="round"/>
        <path d="m3 16 40 3v8L3 24Z" fill="var(--gift-lid, #c43b4b)" stroke="var(--gift-edge, #962432)" stroke-width=".7" stroke-linejoin="round"/>
        <path d="m43 19 19-7v8l-19 7Z" fill="var(--gift-side, #841a2b)" stroke="var(--gift-edge, #962432)" stroke-width=".7" stroke-linejoin="round"/>
        <path d="m19 17.3 7.5.6v26.9l-7.5-.6Z" fill="var(--gift-ribbon, #f0c878)"/>
        <path d="m19 17.3 15.5-6.9 7.4.5-15.4 7Z" fill="var(--gift-ribbon, #f0c878)"/>
        <path d="m51 16 4.7-1.7v27l-4.7 1.6Z" fill="var(--gift-ribbon-side, #d39b54)"/>
        <path d="M29.5 13.5c-6.1 2.7-14.4-4.1-10.8-7.3 3.1-2.6 8.9 3.7 10.8 7.3Zm0 0c3.5-6.3 13.8-9.9 14.4-5.7.5 3.4-7.7 6.1-14.4 5.7Z" fill="none" stroke="var(--gift-ribbon, #f0c878)" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M29.6 13.5c-2.6.9-5.8 2.7-7.1 5.1m7.1-5.1c2.2 1.1 4.2 2.8 5.6 4.9" fill="none" stroke="var(--gift-ribbon, #f0c878)" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="29.6" cy="13.5" r="1.8" fill="var(--gift-ribbon, #f0c878)"/>
      </symbol>
      <symbol id="ni-gifts" viewBox="0 0 126 63">
        <ellipse cx="63" cy="53" rx="58" ry="5.5" fill="#887354" opacity=".13"/>
        <use href="#ni-gift" x="57" y="0" width="65" height="53" style="--gift-face: #e6b769; --gift-side: #bd8d45; --gift-top: #f8db98; --gift-lid: #efc87c; --gift-edge: #b98943; --gift-ribbon: #a74750; --gift-ribbon-side: #8e3a45"/>
        <use href="#ni-gift" x="3" y="6" width="68" height="55"/>
        <use href="#ni-gift" x="62" y="22" width="47" height="38" style="--gift-face: #e9e6d5; --gift-side: #c9cbb7; --gift-top: #fff9e7; --gift-lid: #f5f1df; --gift-edge: #bcc2ad; --gift-ribbon: #aa3545; --gift-ribbon-side: #872635"/>
      </symbol>
      <symbol id="ni-ledge" viewBox="0 0 160 16" preserveAspectRatio="none">
        <path d="M0 14C10 9 20 8 34 8c15 0 22-3 35-3s17 2 28 2c13 0 20-2 34-1 9 0 19 2 29 6-15-1-25-1-37 0-11 1-17 2-25 1s-13-2-22-1c-11 2-18 3-30 1-13-1-29 1-46 1Z" fill="url(#ni-cap)"/>
        <path d="M13 12c14-2 35-1 48-4m23 1c16 2 31-2 45-1" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>
      </symbol>
      <symbol id="ni-holly" viewBox="0 0 34 22">
        <path d="M17 13C8 15 5 9 1 6c4 1 6-1 8-3 1 3 3 4 6 3 0 4 2 5 2 7Zm1 0c1-7 7-11 15-10-2 2-3 4-2 6-4 0-6 2-6 4-3-1-4 1-7 0Z" fill="var(--sprig, #46826a)"/>
        <path d="M8 7c3 1 6 3 9 6m2-1 8-6" fill="none" stroke="#eac5b8" stroke-width=".75"/>
        <circle cx="14.7" cy="14" r="2.65" fill="#b3444b"/><circle cx="20" cy="14.4" r="2.65" fill="#98323d"/><circle cx="17.4" cy="17.8" r="2.65" fill="#c35959"/>
      </symbol>
      <symbol id="ni-fir-far" viewBox="0 0 48 78">
        <path d="M22 61h4v15h-4Z" fill="currentColor"/>
        <path d="M24 1c-4 11-10 20-16 25 4 0 6-1 9-2-4 10-8 15-15 21 5 1 9 0 12-1-3 7-8 13-14 18 8 1 11-1 16-2-2 4-4 7-6 8 5 0 11-1 14-3 4 2 9 3 14 3l-6-8c6 2 10 3 16 2-6-5-11-11-15-18 5 2 9 2 13 1-7-6-12-11-16-21 4 2 7 2 10 2C32 19 28 10 24 1Z" fill="currentColor"/>
      </symbol>
      <symbol id="ni-fir-near" viewBox="0 0 68 105">
        <ellipse cx="34" cy="100" rx="32" ry="3" fill="#375f50" opacity=".12"/>
        <path d="M31 77h5v22h-5Z" fill="#836a51"/>
        <path d="M34 3C29 18 21 32 13 38c5 1 9 0 12-2-6 14-13 24-21 30 6 2 11 0 16-2-5 11-12 19-20 25 11 2 18-1 23-4-2 4-5 6-7 8 7 0 13-1 18-4 5 3 12 4 18 4l-7-8c7 3 14 5 23 4-9-7-15-15-21-25 6 2 11 3 17 2-8-6-15-16-21-30 4 2 8 3 12 2C47 31 39 16 34 3Z" fill="url(#ni-fir)"/>
        <path d="M34 4c-4 12-11 24-17 30 6 0 11-5 16-5s9 5 17 6C42 26 38 16 34 4ZM24 46C21 52 16 58 11 62c7 0 13-5 20-6 8-2 14 5 25 5l-8-9c-10 0-13-8-24-6ZM16 75c-3 4-7 8-11 11 9-1 15-6 21-6 7 0 11 4 18 3-6-1-12-8-18-9Z" fill="#fffbf6" opacity=".94"/>
        <path d="M34 33c-2 14-2 37 0 51" stroke="#a8c3a0" opacity=".38" stroke-width=".8" fill="none"/>
      </symbol>
      <symbol id="ni-red-bauble" viewBox="0 0 28 32">
        <ellipse cx="14" cy="29" rx="10" ry="2" fill="#673441" opacity=".16"/>
        <path d="M12 6V4a2 2 0 1 1 4 0v2" fill="none" stroke="#a87738" stroke-width=".97"/>
        <rect x="11" y="5.5" width="6" height="4" rx="1" fill="url(#ni-gold)" stroke="#b78448" stroke-width=".65"/>
        <circle cx="14" cy="18.5" r="10.5" fill="url(#ni-bauble-red)"/>
        <path d="M6.9 16.2a7.4 7.4 0 0 1 4.1-4.5" fill="none" stroke="#ffd5d4" stroke-width="1.15" stroke-linecap="round" opacity=".76"/>
        <path d="M5.8 23.8c4.6 1.4 10.5-.3 15.2-3.2" fill="none" stroke="#ecc17e" stroke-width=".6" opacity=".74"/>
      </symbol>
      <symbol id="ni-ribbon-stars" viewBox="0 0 1320 13" preserveAspectRatio="none">
        <g color="#f5dcac">
          <use href="#ni-spark" x="116" y="3.4" width="5" height="5" opacity=".62"/>
          <use href="#ni-spark" x="335" y="3.9" width="4" height="4" opacity=".53"/>
          <use href="#ni-spark" x="642" y="2.9" width="6" height="6" opacity=".7"/>
          <use href="#ni-spark" x="954" y="3.9" width="4" height="4" opacity=".54"/>
          <use href="#ni-spark" x="1193" y="3.4" width="5" height="5" opacity=".62"/>
        </g>
        <g fill="#fff3d1" opacity=".33">
          <circle cx="238" cy="7.2" r=".68"/><circle cx="473" cy="5.1" r=".54"/>
          <circle cx="805" cy="7.1" r=".57"/><circle cx="1071" cy="5.1" r=".65"/>
        </g>
      </symbol>
      <symbol id="ni-hanging-stars" viewBox="0 0 52 33">
        <path d="M14 0v12m25-12v20" fill="none" stroke="#b8935b" stroke-width=".65" opacity=".85"/>
        <use href="#ni-star" x="9.5" y="11.5" width="9" height="9"/>
        <use href="#ni-star" x="33" y="19.5" width="12" height="12"/>
      </symbol>
  `;

  const snowArtwork = `
    <circle cx="15" cy="65" r="52" fill="url(#ni-ruby-bokeh)" opacity="0.66"/>
    <circle cx="74" cy="17" r="37" fill="url(#ni-bokeh)" opacity="0.66"/>
    <circle cx="21" cy="248" r="42" fill="url(#ni-ruby-bokeh)" opacity="0.66"/>
    <circle cx="23" cy="516" r="44" fill="url(#ni-bokeh)" opacity="0.66"/>
    <circle cx="96" cy="568" r="31" fill="url(#ni-ruby-bokeh)" opacity="0.66"/>
    <circle cx="1287" cy="38" r="47" fill="url(#ni-bokeh)" opacity="0.66"/>
    <circle cx="1312" cy="164" r="40" fill="url(#ni-ruby-bokeh)" opacity="0.66"/>
    <circle cx="1296" cy="482" r="49" fill="url(#ni-ruby-bokeh)" opacity="0.66"/>
    <circle cx="1311" cy="566" r="47" fill="url(#ni-bokeh)" opacity="0.66"/>
    <g class="ni-snow-layer far" fill="#fffdfb" color="#fffaf6">
      <circle cx="22.5" cy="532.4" r="0.92" opacity="0.81"/>
      <circle cx="5.8" cy="410.2" r="0.94" opacity="0.94"/>
      <circle cx="121.3" cy="602.0" r="1.20" opacity="0.56"/>
      <circle cx="138.9" cy="177.4" r="0.88" opacity="0.74"/>
      <circle cx="661.5" cy="359.6" r="0.89" opacity="0.78"/>
      <circle cx="666.1" cy="478.6" r="0.89" opacity="0.81"/>
      <circle cx="1298.6" cy="249.4" r="1.08" opacity="0.80"/>
      <circle cx="329.2" cy="130.8" r="0.91" opacity="0.57"/>
      <circle cx="652.2" cy="552.0" r="1.19" opacity="0.56"/>
      <circle cx="393.2" cy="609.3" r="0.74" opacity="0.61"/>
      <circle cx="656.3" cy="164.4" r="1.16" opacity="0.83"/>
      <circle cx="657.6" cy="178.3" r="0.76" opacity="0.60"/>
      <circle cx="548.1" cy="512.5" r="0.84" opacity="0.84"/>
      <circle cx="9.5" cy="85.2" r="1.19" opacity="0.87"/>
      <circle cx="12.7" cy="239.9" r="0.90" opacity="0.72"/>
      <circle cx="656.8" cy="596.4" r="0.79" opacity="0.89"/>
      <circle cx="21.2" cy="577.3" r="0.72" opacity="0.80"/>
      <circle cx="1308.9" cy="593.2" r="1.13" opacity="0.75"/>
      <circle cx="776.4" cy="412.9" r="1.09" opacity="0.86"/>
      <circle cx="1293.2" cy="612.7" r="0.96" opacity="0.77"/>
      <circle cx="15.3" cy="342.7" r="1.18" opacity="0.71"/>
      <circle cx="663.8" cy="325.8" r="0.89" opacity="0.62"/>
      <circle cx="1296.0" cy="50.6" r="0.96" opacity="0.63"/>
      <circle cx="652.2" cy="486.5" r="0.88" opacity="0.84"/>
      <circle cx="656.8" cy="597.0" r="1.00" opacity="0.79"/>
      <circle cx="21.0" cy="341.9" r="1.16" opacity="0.87"/>
      <circle cx="664.3" cy="595.9" r="1.12" opacity="0.82"/>
      <circle cx="1313.3" cy="607.9" r="1.11" opacity="0.78"/>
      <circle cx="1214.3" cy="600.0" r="1.21" opacity="0.89"/>
      <circle cx="16.8" cy="576.5" r="0.91" opacity="0.80"/>
      <circle cx="16.0" cy="568.2" r="0.91" opacity="0.68"/>
    </g>
    <g class="ni-snow-layer mid" fill="#fffdfb" color="#fffaf6">
      <circle cx="1310.1" cy="195.9" r="1.33" opacity="0.74"/>
      <circle cx="65.0" cy="331.9" r="1.77" opacity="0.86"/>
      <circle cx="1296.6" cy="606.2" r="1.42" opacity="0.93"/>
      <circle cx="177.3" cy="278.6" r="1.64" opacity="0.61"/>
      <circle cx="18.8" cy="608.1" r="1.39" opacity="0.78"/>
      <circle cx="652.6" cy="68.3" r="1.79" opacity="0.66"/>
      <circle cx="1299.6" cy="571.2" r="1.48" opacity="0.89"/>
      <circle cx="386.4" cy="568.5" r="1.68" opacity="0.67"/>
      <circle cx="655.6" cy="600.8" r="1.45" opacity="0.72"/>
      <circle cx="7.3" cy="219.3" r="1.18" opacity="0.89"/>
      <circle cx="22.9" cy="593.9" r="1.58" opacity="0.90"/>
      <circle cx="1294.2" cy="240.4" r="1.83" opacity="0.57"/>
      <circle cx="665.5" cy="581.4" r="1.61" opacity="0.65"/>
      <circle cx="766.0" cy="600.4" r="1.26" opacity="0.79"/>
      <circle cx="660.5" cy="186.5" r="1.38" opacity="0.65"/>
      <circle cx="1297.8" cy="321.5" r="1.39" opacity="0.91"/>
      <circle cx="903.9" cy="552.6" r="1.80" opacity="0.86"/>
      <circle cx="986.3" cy="564.1" r="1.72" opacity="0.93"/>
      <circle cx="19.1" cy="561.2" r="1.42" opacity="0.64"/>
      <circle cx="657.8" cy="560.1" r="1.37" opacity="0.62"/>
      <circle cx="1137.7" cy="555.5" r="1.74" opacity="0.65"/>
      <circle cx="1306.1" cy="83.2" r="1.68" opacity="0.70"/>
      <circle cx="1219.7" cy="260.8" r="1.45" opacity="0.58"/>
      <circle cx="23.7" cy="588.8" r="1.47" opacity="0.92"/>
    </g>
    <g class="ni-snow-layer near" fill="#fffdfb" color="#fffaf6">
      <use href="#ni-crystal" x="53.8" y="366.2" width="6.8" height="6.8" opacity="0.61"/>
      <circle cx="128.0" cy="248.5" r="2.13" opacity="0.85"/>
      <circle cx="235.0" cy="561.3" r="2.56" opacity="0.91"/>
      <circle cx="653.8" cy="10.3" r="1.72" opacity="0.77"/>
      <circle cx="654.4" cy="557.3" r="1.93" opacity="0.80"/>
      <circle cx="14.6" cy="557.6" r="1.89" opacity="0.85"/>
      <circle cx="509.2" cy="606.3" r="1.90" opacity="0.87"/>
      <use href="#ni-crystal" x="666.3" y="6.2" width="6.5" height="6.5" opacity="0.78"/>
      <circle cx="670.0" cy="506.4" r="1.97" opacity="0.78"/>
      <circle cx="819.1" cy="609.6" r="1.77" opacity="0.75"/>
      <circle cx="870.7" cy="570.0" r="1.93" opacity="0.76"/>
      <circle cx="911.0" cy="323.8" r="2.47" opacity="0.89"/>
      <circle cx="1047.4" cy="561.9" r="1.99" opacity="0.87"/>
      <circle cx="10.7" cy="523.6" r="2.08" opacity="0.89"/>
      <use href="#ni-crystal" x="1314.6" y="613.4" width="6.8" height="6.8" opacity="0.72"/>
      <circle cx="657.8" cy="334.8" r="2.46" opacity="0.57"/>
    </g>
  `;

  let contentObserver = null;
  let footerObserver = null;
  const hatHosts = new Map();

  function markDecoration(el) {
    el.setAttribute('data-ni-el', '1');
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('pointer-events', 'none');
    if (el.localName === 'svg') el.setAttribute('focusable', 'false');
  }

  function createDecoration(className) {
    const el = doc.createElement('div');
    el.className = className;
    markDecoration(el);
    return el;
  }

  function createSvg(className, viewBox, artwork, aspectRatio) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    if (className) svg.setAttribute('class', className);
    if (viewBox) svg.setAttribute('viewBox', viewBox);
    if (aspectRatio) svg.setAttribute('preserveAspectRatio', aspectRatio);
    svg.innerHTML = artwork;
    markDecoration(svg);
    svg.querySelectorAll('*').forEach(markDecoration);
    return svg;
  }

  function createSymbolSvg(className, viewBox, symbol, aspectRatio) {
    return createSvg(className, viewBox, '<use href="#' + symbol + '"/>', aspectRatio);
  }

  function addDecoration(host, className, build, before = null) {
    if (!host) return null;
    return host.querySelector(':scope > .' + className + DECORATION) || host.insertBefore(build(), before);
  }

  function buildSharedDefs() {
    if (doc.getElementById('niSvgDefs')) return;
    const svg = createSvg('', '', sharedArtwork);
    svg.id = 'niSvgDefs';
    svg.style.position = 'absolute';
    svg.style.width = '0';
    svg.style.height = '0';
    svg.style.overflow = 'hidden';
    doc.body.prepend(svg);
  }

  function mountHeader(header, logo, hostType) {
    if (!header) return;

    addDecoration(header, 'ni-cornice', () => {
      const cornice = createDecoration('ni-cornice');
      cornice.appendChild(createSymbolSvg('ni-cornice-svg', '0 0 1320 13', 'ni-ribbon-stars', 'none'));
      return cornice;
    }, header.firstChild);

    addDecoration(header, 'ni-header-stars',
      () => createSymbolSvg('ni-header-stars', '0 0 52 33', 'ni-hanging-stars'));

    if (!logo) return;
    if (!hatHosts.has(logo)) hatHosts.set(logo, logo.getAttribute(HAT_HOST));
    logo.setAttribute(HAT_HOST, hostType);
    addDecoration(logo, 'ni-santa-hat',
      () => createSymbolSvg('ni-santa-hat', '0 0 48 32', 'ni-santa-hat'));
  }

  function mountSnowBackdrop(host, before = null) {
    addDecoration(host, 'ni-snow-backdrop', () => {
      const backdrop = createDecoration('ni-snow-backdrop');
      backdrop.appendChild(createSvg('ni-snow-svg', '0 0 1320 628', snowArtwork, 'none'));
      return backdrop;
    }, before);
  }

  function addSnowCap(host, modifier) {
    addDecoration(host, 'ni-snow-cap',
      () => createSymbolSvg('ni-snow-cap ' + modifier, '0 0 160 16', 'ni-ledge', 'none'));
  }

  function mountCardSnowCaps() {
    addSnowCap(doc.getElementById('mainPeriodFilterContainer'), 'ni-snow-cap--right');
    addSnowCap(doc.getElementById('deptLeaderboardCard'), 'ni-snow-cap--left');
    addSnowCap(doc.getElementById('progressCompetitionCard'), 'ni-snow-cap--mid');
    addSnowCap(doc.getElementById('activityRhythmCard'), 'ni-snow-cap--mid');
    doc.querySelectorAll('#pwSummaryCardGrid > button').forEach((card, index) => {
      const side = index % 2 === 0 ? 'right' : 'left';
      addSnowCap(card, 'ni-snow-cap--summary ni-snow-cap--summary-' + side);
    });
  }

  function refreshTitleMarks() {
    addDecoration(doc.getElementById('followUpCardTitle'), 'ni-title-sprig',
      () => createSymbolSvg('ni-title-sprig', '0 0 34 22', 'ni-holly'));
    addDecoration(doc.getElementById('competitionCardTitle'), 'ni-title-crystal',
      () => createSymbolSvg('ni-title-crystal', '0 0 24 24', 'ni-crystal'));
  }

  function mountOverviewMark() {
    const title = doc.getElementById('staffTitleContainer');
    if (!title) return;

    addDecoration(title.parentElement, 'ni-season-mark', () => createSvg('ni-season-mark', '0 0 60 22', `
      <path d="M2 12c8 0 11 1 18-2m20 0c7 3 10 2 18 2" fill="none" stroke="#bd9b66" opacity=".66"/>
      <use href="#ni-holly" x="20" y="4" width="20" height="13"/>
    `), title.nextSibling);
  }

  function createHorizon(className) {
    const horizon = createDecoration('ni-horizon ' + className);
    horizon.append(
      createSvg('ni-horizon-wave', '0 0 1320 120', `
        <path d="M0 92c138-20 190 2 319 11 96 7 180-3 287-6 131-4 236 12 344 6 149-7 260-37 370-17v34H0Z" fill="#e2b6b7" opacity=".34"/>
        <path d="M0 99c102-15 165 0 245 10 92 11 166 8 246 5 109-5 175-13 277-7 107 6 172 13 278 2 99-12 163-29 274-19v30H0Z" fill="url(#ni-drift)"/>
        <path d="M0 107c56-9 112-8 167 1m75 5c55 6 103 7 145 5m565 0c46-2 88-7 124-13m63-8c45-8 83-8 124-5" fill="none" stroke="#d6a7a9" opacity=".55" stroke-width=".85"/>
      `, 'none'),
      createSvg('ni-horizon-left', '0 25 250 95', `
        <g color="#ac8889" opacity=".42">
          <use href="#ni-fir-far" x="0" y="52" width="35" height="55"/>
          <use href="#ni-fir-far" x="31" y="66" width="26" height="44"/>
          <use href="#ni-fir-far" x="103" y="65" width="26" height="44"/>
          <use href="#ni-fir-far" x="156" y="80" width="19" height="31"/>
          <use href="#ni-fir-far" x="206" y="93" width="13" height="21"/>
        </g>
        <use href="#ni-fir-near" x="42" y="42" width="44" height="68"/>
        <use href="#ni-gifts" x="78" y="77" width="62" height="33"/>
        <use href="#ni-red-bauble" x="137" y="90" width="14" height="18"/>
        <use href="#ni-holly" x="22" y="94" width="23" height="15"/>
      `, 'xMinYMax meet'),
      createSvg('ni-horizon-right', '0 25 250 95', `
        <g color="#ac8889" opacity=".42">
          <use href="#ni-fir-far" x="48" y="91" width="13" height="22"/>
          <use href="#ni-fir-far" x="92" y="83" width="17" height="28"/>
          <use href="#ni-fir-far" x="129" y="68" width="22" height="36"/>
          <use href="#ni-fir-far" x="194" y="57" width="27" height="45"/>
          <use href="#ni-fir-far" x="224" y="49" width="26" height="59"/>
        </g>
        <use href="#ni-fir-near" x="166" y="41" width="46" height="70"/>
        <use href="#ni-gifts" x="108" y="77" width="66" height="33"/>
        <use href="#ni-red-bauble" x="99" y="91" width="14" height="18"/>
        <use href="#ni-holly" x="220" y="94" width="23" height="15"/>
      `, 'xMaxYMax meet')
    );
    return horizon;
  }

  function mountNotebookHorizon(notebook) {
    const toolbar = notebook?.querySelector(':scope > #pwBottomStickyToolbar');
    const horizon = addDecoration(notebook, 'ni-horizon', () => createHorizon('ni-horizon--notebook'), toolbar);
    if (!horizon || !toolbar || footerObserver) return;

    const updateFooterHeight = () => {
      const height = Math.ceil(toolbar.getBoundingClientRect().height);
      if (height > 0) horizon.style.setProperty('--ni-note-footer-height', height + 'px');
    };
    updateFooterHeight();
    if (typeof win.ResizeObserver === 'function') {
      footerObserver = new win.ResizeObserver(updateFooterHeight);
      footerObserver.observe(toolbar);
    }
  }

  function refreshEmptyState() {
    if (!isMounted()) return;
    const icon = doc.querySelector('#pwItemsList [data-pw-empty-icon="true"]');
    if (!icon || icon.parentElement.matches('.ni-empty-vignette' + DECORATION)) return;

    const vignette = createDecoration('ni-empty-vignette');
    vignette.setAttribute('data-ni-wrap', '1');
    vignette.appendChild(createSvg('ni-empty-vignette-bg', '0 0 375 104', `
      <ellipse cx="181" cy="62" rx="150" ry="42" fill="url(#ni-ruby-bokeh)" opacity=".66"/>
      <ellipse cx="223" cy="73" rx="114" ry="31" fill="url(#ni-halo)" opacity=".62"/>
      <path d="M24 89c42-1 70-15 112-15 20 0 39 7 56 7 23 0 41-9 66-8 33 1 59 11 93 16-34 13-100 14-161 14-74 0-132-4-166-14Z" fill="url(#ni-drift)"/>
      <path d="M50 90c24 0 51-8 70-10m139-1c22 2 39 8 65 10" fill="none" stroke="#d6a7a9" stroke-width=".8"/>
      <use href="#ni-fir-far" x="65" y="44" width="24" height="38" color="#ac8889" opacity=".56"/>
      <use href="#ni-fir-near" x="84" y="28" width="43" height="68"/>
      <use href="#ni-gifts" x="224" y="48" width="82" height="47"/>
      <use href="#ni-holly" x="62" y="80" width="26" height="17"/>
      <use href="#ni-holly" x="296" y="81" width="25" height="16"/>
      <use href="#ni-red-bauble" x="213" y="77" width="17" height="20"/>
      <use href="#ni-crystal" x="61" y="32" width="10" height="10" color="#a55c69" opacity=".7"/>
      <use href="#ni-spark" x="144" y="26" width="7" height="7" color="#b58748"/>
      <use href="#ni-spark" x="249" y="25" width="9" height="9" color="#b58748"/>
    `));
    icon.replaceWith(vignette);
    vignette.appendChild(icon);
  }

  function isThemeActive() {
    return doc.body?.dataset.interiorTheme === 'noel-advent';
  }

  function mount() {
    if (!isThemeActive()) return;
    buildSharedDefs();

    const dashboard = doc.getElementById('mainDashboard');
    mountSnowBackdrop(dashboard, dashboard?.firstChild);

    const mainHeader = doc.getElementById('mainAppHeader');
    mountHeader(
      mainHeader,
      doc.querySelector('#headerUserProfileButton > span[aria-hidden="true"]'),
      'header'
    );

    const notebook = doc.getElementById('personalWorkspacePageView');
    const notebookHeader = notebook?.querySelector('[data-pw-part="header"]');
    mountHeader(
      notebookHeader,
      notebookHeader?.querySelector('.fa-book-bookmark')?.parentElement,
      'notebook'
    );

    mountCardSnowCaps();
    refreshTitleMarks();
    mountOverviewMark();
    addDecoration(doc.getElementById('mainWorkspaceView'), 'ni-horizon',
      () => createHorizon('ni-horizon--dashboard'));
    mountNotebookHorizon(notebook);
    mountSnowBackdrop(doc.getElementById('pwItemsScrollContainer'));

    refreshEmptyState();
    if (!contentObserver && typeof win.MutationObserver === 'function') {
      contentObserver = new win.MutationObserver(() => {
        if (!isMounted()) return;
        refreshTitleMarks();
        refreshEmptyState();
      });
      const pwList = doc.getElementById('pwItemsList');
      const competitionTitle = doc.getElementById('competitionCardTitle');
      if (pwList) contentObserver.observe(pwList, { childList: true });
      if (competitionTitle) contentObserver.observe(competitionTitle, { childList: true });
    }
  }

  function unmount() {
    contentObserver?.disconnect();
    contentObserver = null;
    footerObserver?.disconnect();
    footerObserver = null;
    [doc.documentElement, doc.body].forEach(root => {
      if (root?.dataset.interiorTheme === 'noel-advent') delete root.dataset.interiorTheme;
    });

    doc.querySelectorAll('.ni-empty-vignette[data-ni-wrap="1"]').forEach(vignette => {
      const icon = vignette.querySelector(':scope > [data-pw-empty-icon="true"]');
      if (icon) vignette.replaceWith(icon);
      else vignette.remove();
    });
    doc.querySelectorAll(DECORATION).forEach(el => el.remove());
    hatHosts.forEach((previous, host) => {
      if (previous === null) host.removeAttribute(HAT_HOST);
      else host.setAttribute(HAT_HOST, previous);
    });
    hatHosts.clear();
  }

  function isMounted() {
    return isThemeActive() && Boolean(doc.getElementById('niSvgDefs'));
  }

  win.NoelInteriorTheme = { mount, unmount, isMounted, refreshEmptyState };
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
