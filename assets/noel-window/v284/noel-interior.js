/* Decorative SVGs for the confirmed Noel interior theme. */
(function (win, doc) {
  'use strict';
  if (!win || !doc) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DECORATION = '[data-ni-el="1"]';
  const HAT_HOST = 'data-ni-hat-host';
  const SNOW_STORAGE_KEY = 'baocao_noel_snow_enabled_v1';
  const SNOW_ATTRIBUTE = 'data-noel-snow';
  const SNOW_CANVAS_MAX_DPR = 1;
  const SPRITE_SUPERSAMPLE = 2;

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
        <linearGradient id="ni-snow-pillow" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#F2F7FC"/>
        </linearGradient>
        <linearGradient id="ni-drift" x2="0" y2="1">
          <stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#edf6ff" stop-opacity=".84"/>
        </linearGradient>
        <linearGradient id="ni-n2-cranberry-sheen" gradientUnits="userSpaceOnUse" x1="38" y1="67" x2="365" y2="0">
          <stop offset="0%" stop-color="#641A39"/>
          <stop offset="31%" stop-color="#8D2948"/>
          <stop offset="47%" stop-color="#A73754"/>
          <stop offset="53%" stop-color="#AC3E59"/>
          <stop offset="62%" stop-color="#94304D"/>
          <stop offset="100%" stop-color="#641A39"/>
        </linearGradient>
        <linearGradient id="ni-n2-antique-gold" gradientUnits="userSpaceOnUse" x1="8" y1="48" x2="46" y2="8">
          <stop offset="0%" stop-color="#5E3916"/>
          <stop offset="33%" stop-color="#75491B"/>
          <stop offset="54%" stop-color="#8B5A23"/>
          <stop offset="68%" stop-color="#7E501F"/>
          <stop offset="100%" stop-color="#65401B"/>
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
        <radialGradient id="ni-snow-puff" cx=".42" cy=".38" r=".62">
          <stop offset="0" stop-color="#FFFFFF"/>
          <stop offset=".45" stop-color="#DCECF9"/>
          <stop offset=".78" stop-color="#9BBBD6" stop-opacity=".86"/>
          <stop offset="1" stop-color="#87ABC7" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <symbol id="ni-crystal" viewBox="0 0 24 24">
        <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.2">
          <path d="M12 1v22m9.5-16.5-19 11m0-11 19 11M9 3.8l3 3 3-3m-6 16.4 3-3 3 3M3.4 10.5l4.1-1.1L6.4 5.3m11.2 13.4-1.1-4.1 4.1-1.1M3.4 13.5l4.1 1.1-1.1 4.1m11.2-13.4-1.1 4.1 4.1 1.1"/>
        </g>
      </symbol>
      <symbol id="ni-snow-crystal" viewBox="0 0 24 24">
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <defs>
            <path id="ni-snow-crystal-shape" d="M12 2.2v19.6m8.49-14.7-16.98 9.8m0-9.8 16.98 9.8
              M9.7 4.2 12 6.8l2.3-2.6m3.45 1.98-1.05 3.22 3.3.7m0 3.8-3.3.7 1.05 3.22
              m-3.45 1.98-2.3-2.6-2.3 2.6m-3.45-1.98 1.05-3.22-3.3-.7m0-3.8 3.3-.7-1.05-3.22"
              vector-effect="non-scaling-stroke"/>
          </defs>
          <use href="#ni-snow-crystal-shape" stroke="#7B9BB7" stroke-width="2.25"/>
          <use href="#ni-snow-crystal-shape" stroke="#FFFFFF" stroke-width="1"/>
          <circle cx="12" cy="12" r="1.45" fill="#FFFFFF" stroke="#82A2BD" stroke-width=".75" vector-effect="non-scaling-stroke"/>
        </g>
      </symbol>
      <symbol id="ni-snow-star" viewBox="0 0 20 20">
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <defs>
            <path id="ni-snow-star-shape" d="M10 2.2v15.6m6.75-11.7-13.5 7.8m0-7.8 13.5 7.8
              M8.4 4.1 10 5.7l1.6-1.6m-3.2 11.8L10 14.3l1.6 1.6"
              vector-effect="non-scaling-stroke"/>
          </defs>
          <use href="#ni-snow-star-shape" stroke="#85A5C0" stroke-width="2.05"/>
          <use href="#ni-snow-star-shape" stroke="#FFFFFF" stroke-width=".95"/>
        </g>
      </symbol>
      <symbol id="ni-snow-mote" viewBox="0 0 14 14">
        <circle cx="7" cy="7" r="6.4" fill="url(#ni-snow-puff)"/>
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
      <defs>
        <radialGradient id="pa10-scene-halo">
          <stop stop-color="#d6e9fb" stop-opacity=".68"/>
          <stop offset=".56" stop-color="#e6f2ff" stop-opacity=".43"/>
          <stop offset="1" stop-color="#f8fbff" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="pa10-scene-snow" cx=".33" cy=".25" r=".77">
          <stop offset=".33" stop-color="#fffdfb"/>
          <stop offset=".67" stop-color="#f6f4f6"/>
          <stop offset="1" stop-color="#c2cbd7"/>
        </radialGradient>
        <linearGradient id="pa10-scene-gold" x2="1" y2=".2">
          <stop stop-color="#a65a22"/>
          <stop offset=".22" stop-color="#e9ad58"/>
          <stop offset=".43" stop-color="#fff0b3"/>
          <stop offset=".59" stop-color="#f0c46c"/>
          <stop offset=".83" stop-color="#bd772f"/>
          <stop offset="1" stop-color="#8e4c25"/>
        </linearGradient>
        <linearGradient id="pa10-scene-ruby" x2=".85" y2="1">
          <stop stop-color="#cd5263"/>
          <stop offset=".45" stop-color="#a82a49"/>
          <stop offset="1" stop-color="#69213b"/>
        </linearGradient>
        <linearGradient id="pa10-scene-pine" x2=".85" y2="1">
          <stop stop-color="#649a79"/>
          <stop offset="1" stop-color="#214d45"/>
        </linearGradient>
        <linearGradient id="pa10-scene-ivory" x2=".85" y2="1">
          <stop stop-color="#fff8dc"/>
          <stop offset="1" stop-color="#d9aa63"/>
        </linearGradient>
        <linearGradient id="pa10-scene-hat" x2=".85" y2="1">
          <stop stop-color="#55434e"/>
          <stop offset="1" stop-color="#29232f"/>
        </linearGradient>
        <linearGradient id="pa10-scene-bank">
          <stop stop-color="#ccdff2" stop-opacity="0"/>
          <stop offset=".28" stop-color="#c7dfed" stop-opacity=".82"/>
          <stop offset=".69" stop-color="#e0eef9" stop-opacity=".74"/>
          <stop offset="1" stop-color="#f2f8ff" stop-opacity="0"/>
        </linearGradient>
        <path id="pa10-scene-star" d="M0-4.8C.45-1.1 1.1-.45 4.8 0 1.1.45.45 1.1 0 4.8-.45 1.1-1.1.45-4.8 0-1.1-.45-.45-1.1 0-4.8Z"/>
        <g id="pa10-scene-flake" fill="none" stroke="currentColor" stroke-width=".62" stroke-linecap="round">
          <path d="M0-4V4M-3.46-2l6.92 4m0-4-6.92 4"/>
          <path d="m-1.2-3.12 1.2 1.1 1.2-1.1m-2.4 6.24 1.2-1.1 1.2 1.1m-4.1-4.2 1.57-.32-.34-1.5M2.9 1.08l-1.57.32.34 1.5m1.23-3.98-1.57-.32.34-1.5M-2.9 1.08l1.57.32-.34 1.5"/>
        </g>
        <g id="pa10-scene-bell">
          <path d="M-1.3 1.55V.46a1.3 1.3 0 0 1 2.6 0v1.09" fill="none" stroke="#a66b33" stroke-width=".8"/>
          <circle cy="13.4" r="1.23" fill="#a66228"/>
          <path d="M0 1.35c-2.8 0-4.1 2.13-4.23 4.5-.18 2.87-.64 4.15-1.99 5.69-.3.35-.15.72.19.84 3.65 1.14 8.41 1.14 12.06 0 .34-.12.49-.49.19-.84-1.35-1.54-1.81-2.82-1.99-5.69C4.1 3.48 2.8 1.35 0 1.35Z" fill="url(#pa10-scene-gold)" stroke="#a56530" stroke-width=".39"/>
          <path d="M-2.06 3.85c-.67 1.09-.81 2.36-.92 3.86m-2 2.4c3.03.62 6.93.62 9.96 0" fill="none" stroke="#fff0bf" stroke-width=".53" stroke-linecap="round" opacity=".88"/>
          <path d="M-5.75 11.96c3.45.83 8.05.83 11.5 0" fill="none" stroke="#9c5728" stroke-width=".52" stroke-linecap="round"/>
        </g>
      </defs>

      <symbol id="ni-n2-merry-christmas" viewBox="0 0 407 67"><path fill="url(#ni-n2-cranberry-sheen)" fill-rule="nonzero" d="M15.6 26.1C11.5 36.7 8.8 43.2 7.8 44.4C7 45.6 5.6 46 4.2 46.2L2.4 46.4C2 46.5 2 47.6 2.4 48C4.4 47.8 6.6 47.8 9.2 47.8C12.2 47.8 14.8 47.8 16.6 48C16.9 47.6 17 46.7 16.8 46.4L14 45.9C12.4 45.6 12.1 45.1 12.1 44.4C12.1 43.2 12.9 40.7 16 32.5L20.8 19.5C21.7 16.9 22.7 14.2 23.7 11.9L23.8 11.9L26 33.4C26.8 40.8 27.1 44.2 27 46.5C27.3 46.8 27.9 47 28.2 46.7C31.1 41.9 34.8 37.1 38.5 32.3L48.2 19.7C51.7 15.2 53.3 13.1 54.2 11.9L54.4 12C53.8 13.9 52.9 16.8 51.9 20L46.8 36.8C45.6 40.8 44.3 44.2 43.5 44.9C42.8 45.6 41.2 46 40 46.2L38.4 46.4C37.9 46.6 37.9 47.6 38.4 48C40.7 47.8 43.5 47.8 46.1 47.8C49 47.8 51.9 47.8 54.3 48C54.8 47.7 55 46.8 54.5 46.4L52.4 46.2C50.6 46 49.7 45.5 49.8 44.4C49.9 43.4 50.3 41.2 51.7 36.4L57.2 16.6C58.6 11.7 59.3 9.7 60.2 8.7C60.8 8 61.8 7.6 64 7.2L65.5 6.9C65.8 6.5 66 5.6 65.5 5.3C63.5 5.5 61.5 5.5 59 5.5C57.3 5.5 56.1 5.5 55.1 5.3C54.7 6.5 53.7 9 48.8 15.2L38.7 28.4C36.2 31.5 33.8 34.8 31.3 37.8L31.2 37.8C30.9 35 30.5 31.6 29.8 26.1L28.8 17.8C28 12.3 27.5 8.4 28.4 5.3C27.1 5.5 25.6 5.5 24.1 5.5C22.2 5.5 20.1 5.5 17.1 5.3C16.5 5.6 16.4 6.5 16.8 6.9L19.8 7.4C21 7.6 21.6 8 21.6 8.8C21.6 9.9 21 12 18.9 17.4ZM78.1 21.6C76.2 21.6 73.7 22.2 70.4 24.7C63.4 30.1 60.9 37.9 60.9 41.9C60.9 45.1 62.2 48.7 66.1 48.7C68.7 48.7 72.4 47.6 76.3 42.8C76.4 42.3 76 41.7 75.5 41.7C72.7 44.2 71.1 45.5 68.7 45.5C67 45.5 65.7 44 65.7 41.8C65.7 39.2 66.1 37.2 66.6 36.1C75.8 33.6 82.1 30.4 82.1 25.5C82.1 23.8 80.7 21.6 78.1 21.6ZM76.8 23.6C78 23.6 78.3 24.5 78.3 25.1C78.3 25.7 77.8 27.6 75.8 29.5C73.4 31.7 71.4 32.9 67.2 34.2C68 32.3 69.5 29.4 71.9 26.7C74.3 24.2 75.9 23.6 76.8 23.6ZM92.3 21.6C89.2 21.6 86.8 24.3 84.8 27.8C84.7 28.6 85.1 28.9 85.8 28.8C86.9 27.3 88.7 25.5 90.3 25.5C90.9 25.5 91 26.1 90.8 26.8C89.1 33.1 85.1 44.4 84.2 47C83.8 48.4 85.7 48.7 86.4 48.7C86.9 48.7 87.2 48.4 87.4 47.9C90.8 40.5 94.4 32.7 98.3 27.7C99.3 26.4 100 25.8 100.6 25.8C101.2 25.8 101.6 26.6 101.9 28.3C102.2 29.6 103.2 29.6 104 28.6C104.7 27.6 105.3 25.7 105.3 24.8C105.3 23.8 105 21.6 102.7 21.6C101.1 21.6 99.5 23.1 98.1 25C96.4 27.1 93.3 32.2 91.4 35.8L91 35.8L93.8 27.7C94.4 26 95.5 21.6 92.3 21.6ZM114.1 21.6C111.1 21.6 108.6 24.3 106.6 27.8C106.5 28.6 107 28.9 107.6 28.8C108.7 27.3 110.5 25.5 112.1 25.5C112.7 25.5 112.8 26.1 112.7 26.8C110.9 33.1 106.9 44.4 106.1 47C105.6 48.4 107.5 48.7 108.2 48.7C108.7 48.7 109 48.4 109.3 47.9C112.7 40.5 116.2 32.7 120.1 27.7C121.1 26.4 121.8 25.8 122.4 25.8C123 25.8 123.4 26.6 123.7 28.3C124 29.6 125 29.6 125.8 28.6C126.5 27.6 127.1 25.7 127.1 24.8C127.1 23.8 126.8 21.6 124.6 21.6C123 21.6 121.4 23.1 119.9 25C118.2 27.1 115.1 32.2 113.2 35.8L112.8 35.8L115.6 27.7C116.2 26 117.3 21.6 114.1 21.6ZM135 21.6C131.9 21.6 129.1 25.6 127.8 29.9C127.9 30.5 128.3 30.9 129 30.7C130.3 28 131.4 25.9 132.7 25.9C133.9 25.9 135 28.4 135.1 35.5C135.2 40.9 134.7 46.8 133.8 50.1C132.6 54.3 129.8 58.3 128.2 59.7C126.7 60.9 125.5 61.5 124.7 61.5C123.7 61.5 123.1 60.6 122.9 60.3C122.4 59.7 121.8 59.3 121.2 59.3C119.8 59.3 118.6 60.4 118.6 62C118.6 63.6 119.9 65 121.9 65C124 65 127.2 64 131.9 58.5C137 52.7 139.3 48.5 142.5 43.2C148.2 33.5 150 25.2 149.9 23.6C149.9 22.9 149.7 22.6 149.3 22.4C148.8 22 148 21.8 147.5 21.8C147.1 21.8 146.1 21.9 146 23.8C145.9 25.4 145 31.9 143.6 35.6C142.2 39.5 140.4 43.5 138.2 46.6L138 46.6C138.9 41.3 139 36.6 139 32.5C138.8 28 138.3 21.6 135 21.6ZM201.6 4.5C193.2 4.5 185.5 7.4 180.1 12.3C174.9 17 171 24.1 171 31.6C171 45 180.6 48.8 188.9 48.8C191.1 48.8 193.2 48.3 195.1 48C197 47.7 198.7 47.3 200.1 47.3C202.3 43.4 203.7 40 204.3 38.3C204.1 37.7 203.4 37.6 202.8 37.8C199.7 42.9 195.7 46.8 189 46.8C180.9 46.8 176.6 41.9 176.6 32.8C176.6 24.3 180.9 16.8 184.1 13.6C190 7.9 196 6.5 200.5 6.5C207.1 6.5 208.7 9.5 207.5 15.1C207.7 15.6 209 15.6 209.2 15.1C209.8 12.8 211.1 9 212.1 6.5C210.5 5.9 206.6 4.5 201.6 4.5ZM227.1 2C224.9 2.1 220.6 3 219.6 3.5C219.3 3.7 219.3 4 219.4 4.3L220.8 5.2C221.8 5.9 221.5 6.8 220.1 11L207.9 47C207.4 48.5 209 48.7 209.7 48.7C210.3 48.7 210.6 48.4 210.9 47.9C212.6 44.6 215.8 38.4 218.6 34.6C222 30.2 224.1 28.1 226.8 26.1C228 25.1 229.3 24.3 230.2 24.3C231.1 24.3 231.6 25 231.6 26.3C231.6 29.8 228.7 38.6 227 42.8C226 45 225.4 46 224.4 46C224 46 223.3 45.5 222.7 45.1C222.4 44.9 222.1 44.8 221.8 44.8C221 44.8 220.1 45.7 220.1 46.8C220.1 47.3 220.4 48.7 222.5 48.7C223.3 48.7 225 48.3 227.2 46.2C228.8 44.5 230.1 43.1 231.3 40.9C233.6 36.8 236.3 30.4 236.3 25.9C236.3 23.7 235.3 21.6 232.5 21.6C230.7 21.6 228.7 22.5 226.4 24.1C224.1 25.8 220.8 28.4 216.3 34.7L216.1 34.6L222.7 15.4L227.3 2.4ZM248.3 21.6C245.2 21.6 242.8 24.3 240.7 27.8C240.7 28.6 241.1 28.9 241.8 28.8C242.9 27.3 244.6 25.5 246.3 25.5C246.9 25.5 247 26.1 246.8 26.8C245.1 33.1 241.1 44.4 240.2 47C239.8 48.4 241.6 48.7 242.3 48.7C242.8 48.7 243.2 48.4 243.4 47.9C246.8 40.5 250.4 32.7 254.3 27.7C255.3 26.4 256 25.8 256.5 25.8C257.2 25.8 257.6 26.6 257.9 28.3C258.1 29.6 259.2 29.6 259.9 28.6C260.7 27.6 261.3 25.7 261.3 24.8C261.3 23.8 261 21.6 258.7 21.6C257.1 21.6 255.5 23.1 254 25C252.4 27.1 249.2 32.2 247.3 35.8L247 35.8L249.8 27.7C250.3 26 251.5 21.6 248.3 21.6ZM261.3 46.4C261 47.1 261.2 47.6 261.6 48.1C261.9 48.5 262.3 48.7 262.6 48.7C267 48.7 273.6 42.9 274.6 41C274.6 40.5 274.3 40 273.6 40C271.4 42.4 268 44.7 267 44.7C266.4 44.7 266.5 43.9 266.8 43.3L274.4 25.1C275.2 23.2 275.2 22.7 274.8 22.3C274.5 22 274.2 21.6 273.7 21.6C271.6 21.6 266.7 24 263.2 28C263.1 28.6 263.4 29.1 264 29.1C267.2 26.5 268.9 25.7 269.3 25.7C269.8 25.7 269.8 26.3 269.5 27ZM274.9 8.5C272.4 8.5 271.5 11.1 271.5 12.5C271.5 13.6 272.1 14.9 273.7 14.9C275.7 14.9 277.1 12.9 277.1 10.9C277.1 9.5 276.4 8.5 274.9 8.5ZM290.2 21.6C289.3 21.6 287.3 22.2 285.4 23.8C282.7 26.1 281.6 28 281.6 30.5C281.6 31.6 282.2 33.7 283.8 36.4C285.4 39 286.2 41 286.2 42.1C286.2 44.1 284.7 45.7 283.1 45.7C281.5 45.7 279.6 44.1 278.7 43.2C278.2 42.7 277.5 42.7 277 43.2C276.3 43.9 276 44.6 276 45.3C276 46.7 277.5 48.7 279.9 48.7C282.4 48.7 284.7 47.8 286.4 46.4C288.8 44.3 289.7 41.9 289.7 40.2C289.9 37.4 288.9 35.8 287.3 33.1C285.4 30 285.1 28.6 285.1 27.3C285.1 26.3 285.9 24.7 287.7 24.7C289.7 24.7 290.6 25.7 291.7 26.8C292 27.3 292.4 27.4 292.9 27.3C293.4 27 294 26.3 294 25.3C294 23.7 292.5 21.6 290.2 21.6ZM314.3 25C315.2 24.6 315.5 23.3 315.1 22.7L308.1 22.7L310 16.4C309.5 15.8 308.2 15.6 307.5 16L304 22.4L298.8 23.2C298.2 23.5 298 24.4 298.1 25L303.1 25L296.9 43.3C296.3 45.2 296 46.1 296 46.9C296 47.7 296.8 48.7 297.7 48.7C300.4 48.7 306.4 44.8 310 39.4C310.2 38.7 309.8 38.3 309.1 38.3C307 40.7 302.8 44 301.8 44C301.3 44 301 43.7 301.4 42.4L307.3 25ZM337.7 21.6C332.8 21.6 326.8 28.4 322.2 36L322 35.9L326.4 24.3C327 22.8 326.4 21.6 324.9 21.6C320 21.6 316.6 24.5 315 27.6C315 28.1 315.3 28.6 315.9 28.6C317.2 27 319.5 25 321.6 25C322.3 25 322.3 25.7 322 26.8C321.8 27.8 314.9 46.5 314.7 47C314.1 48.5 315.9 48.7 316.6 48.7C317.1 48.7 317.4 48.5 317.7 47.9C321.4 40.8 324 35.9 327.3 31.7C330.8 27.3 334.4 24 336.2 24C338.5 24 336 29.5 335.7 30.2L329.4 47C328.8 48.5 330.5 48.7 331.2 48.7C331.8 48.7 332.1 48.4 332.4 47.9C336.3 40.8 339.2 35.8 342.4 31.7C345.9 27.3 349 24 350.8 24C351.8 24 351.8 24.8 351.8 25.6C351.8 26.8 350.9 29.1 350.5 30.2C349.2 33.5 346.7 39.7 345.3 42.8C344 46 343.8 46.5 343.8 47.1C343.8 47.8 344.7 48.7 345.3 48.7C348.8 48.7 353.9 45.6 356.3 41.5C356.3 41 356.2 40.5 355.3 40.6C353.4 42.8 350.4 44.9 349.3 44.9C348.8 44.9 348.9 44.4 349.1 43.7C349.3 43.2 353.9 32.8 355.1 29.6C355.7 28.1 356.1 26.1 356.1 25.1C356.1 23 355 21.6 352.5 21.6C348.3 21.6 343.5 26.2 337.3 36L337.1 35.9L339.5 30C340.9 26.7 342.3 21.6 337.7 21.6ZM381.3 24.3C381 23.6 380.3 23.1 380.1 22.9C379.7 22.7 379.2 22.5 378.5 22.5C376.9 22.5 375.3 23 372.8 24.4C370.1 25.9 367.4 28.4 364.3 32.7C360.1 38.5 358.7 43.6 358.7 45.1C358.7 46.9 359.7 48.7 361.5 48.7C364.5 48.7 371 44.2 375.6 38.6L375.8 38.7L373.7 44.4C373.1 45.9 373 46.5 373 46.9C373 47.4 373.4 48.7 374.9 48.7C378.4 48.7 382.9 45.1 385.6 41.5C385.6 41 385.2 40.7 384.7 40.7C381.1 43.9 379.2 44.9 378.1 44.9C377.6 44.9 377.3 44.6 377.7 43.5C379.7 37.6 385.3 23.5 386.3 21.1C385.9 20.3 384.2 19.7 383.1 20.2ZM376.5 25C378.2 25 379.3 26.1 379.7 27.3C378.7 31.1 376 36.6 371.2 41.1C367.5 44.4 365.6 45.3 365 45.3C364.4 45.3 364 44.8 364 44C364 39.5 367.9 31.1 372 27.5C374 25.7 375 25 376.5 25ZM400.2 21.6C399.4 21.6 397.3 22.2 395.5 23.8C392.7 26.1 391.6 28 391.6 30.5C391.6 31.6 392.2 33.7 393.9 36.4C395.5 39 396.2 41 396.2 42.1C396.2 44.1 394.7 45.7 393.2 45.7C391.5 45.7 389.6 44.1 388.8 43.2C388.2 42.7 387.5 42.7 387 43.2C386.3 43.9 386.1 44.6 386.1 45.3C386.1 46.7 387.5 48.7 390 48.7C392.4 48.7 394.8 47.8 396.4 46.4C398.8 44.3 399.7 41.9 399.8 40.2C399.9 37.4 398.9 35.8 397.3 33.1C395.5 30 395.2 28.6 395.2 27.3C395.2 26.3 395.9 24.7 397.8 24.7C399.8 24.7 400.6 25.7 401.7 26.8C402.1 27.3 402.5 27.4 402.9 27.3C403.4 27 404.1 26.3 404.1 25.3C404.1 23.7 402.6 21.6 400.2 21.6Z"/></symbol>
      <symbol id="ni-n2-ampersand" viewBox="0 0 54 54"><path fill="url(#ni-n2-antique-gold)" d="M16.1 51.5C20.6 51.5 27 49.6 31.5 44.6C36.4 39 37.8 32.7 38 30.7C38.2 29.5 38.3 26.4 38.3 25.3C40.3 26.9 42.4 29.3 42.7 29.8C43 30.4 43.5 30.7 44.2 30.2C45.4 29.5 48 28.8 49 28.6C49.7 28.5 50.3 28.4 50.7 28C51.2 27.5 51.9 26.4 51.9 25C51.9 23.3 51.3 21.4 49.6 21.4C48.4 21.4 47.5 22.2 47.5 23C47.5 23.2 47.6 23.5 47.8 24C47.9 24.3 48 24.8 48 25.6C48 26.6 47.4 27.5 46.7 27.5C45.6 27.5 45.4 27.2 43.9 25.9C40.8 23.1 38.9 20.9 35.4 20.9C34.5 20.9 31.6 21.4 29.1 23.5C25.9 26.1 24.7 29 24.7 30.7C24.7 32.4 26.1 33.2 27.5 33.2C29.3 33.2 29.6 31.9 29.6 31.4C29.6 31.1 29.3 30.4 29.1 29.6C28.9 28.9 28.6 28.1 28.6 27.5C28.6 25.4 31.3 23.4 33.3 23.4C34.6 23.4 35.9 23.9 36.6 24.5C36.4 29.8 35.6 33 33.2 37.5C29.5 44.3 22.9 47.9 17.6 47.9C12.7 47.9 6.3 45.1 6.3 36.9L6.3 36.4C12.9 31.9 23.7 23.8 29 18.5C35 12.7 37.1 8.7 37.1 5.4C37.1 2.9 35.6 2 34.1 2C32.9 2 31.6 2.9 31.6 4.6C31.6 5.3 31.8 5.5 32.3 6C32.7 6.5 33 7.1 33 8C33 9.6 31.6 12.2 30.7 13.3C28.9 15.7 24.5 20.2 21.7 22.5C21.1 21.6 20.5 20 17.7 20C16.3 20 12.3 20.6 8.1 25C3 30.2 2 35.5 2 38.7C2 45.3 6 51.5 16.1 51.5ZM6.4 34C6.9 31.3 7.9 28.8 9.9 26.1C11.8 23.6 13.9 22.7 14.8 22.7C16 22.7 16.9 23.4 16.9 24.7C16.9 24.8 16.9 25.6 16.8 26.2C14.7 28 11 30.9 6.4 34Z"/></symbol>

      <symbol id="pa10-festive-scene" viewBox="25 0 179 78">
        <ellipse cx="120" cy="50" rx="87" ry="27" fill="url(#pa10-scene-halo)"/>
        <g>
          <use href="#pa10-scene-flake" transform="translate(18 43) scale(.86)" color="#54799e" opacity=".8"/>
          <use href="#pa10-scene-star" transform="translate(71 24) scale(.92)" fill="#e8c47a"/>
          <use href="#pa10-scene-flake" transform="translate(147 15) scale(.88)" color="#54799e" opacity=".78"/>
          <use href="#pa10-scene-star" transform="translate(180 27) scale(.7)" fill="#e8c47a"/>
          <use href="#pa10-scene-star" transform="translate(202 33) scale(.42)" fill="#b1bac8"/>
          <circle cx="7" cy="56" r=".85" fill="#d9a681"/>
          <circle cx="62" cy="39" r="1" fill="#c2adb0"/>
          <circle cx="90" cy="13" r=".82" fill="#dfae86"/>
          <circle cx="164" cy="23" r=".82" fill="#dbb191"/>
          <circle cx="196" cy="55" r=".85" fill="#b6c0c6"/>
        </g>

        <!-- Đôi chuông treo trên trục chéo. -->
        <path d="M46.9 2.5c-2.8 3.1-2.55 6.43-1.06 9.18" fill="none" stroke="#b47e48" stroke-width=".61" stroke-linecap="round"/>
        <path d="M44.4 11.8c-.47 3.68-2.3 6.71-4.6 8.7m6.9-8.03c2.45 1.2 4.04 3.48 4.33 6.19" fill="none" stroke="#97304a" stroke-width=".8" stroke-linecap="round"/>
        <use href="#pa10-scene-bell" transform="translate(42.55 14.7) rotate(23) scale(1.01)"/>
        <use href="#pa10-scene-bell" transform="translate(47.8 17.05) rotate(-22) scale(1.08)"/>
        <path d="M45.37 11.32c-1.4-2.95-4.48-5.04-6.73-3.85-2.29 1.22.33 5.59 6.7 4.49m.44-.38c2.12-2.97 5.75-3.9 7.26-2.29 1.63 2.04-2.29 4.43-7.24 3.02" fill="url(#pa10-scene-ruby)" stroke="#8c2c46" stroke-width=".36"/>
        <path d="M40.25 8.43c1.75-.02 3.14 1.16 4.2 2.87m2.52.26c1.66-1.24 3.27-1.8 4.8-1.38" fill="none" stroke="#f9ac9e" stroke-opacity=".78" stroke-width=".5" stroke-linecap="round"/>
        <path d="M44.51 11.02c.65-.43 1.82-.33 2.45.28.37.62.09 1.24-.59 1.52-.74.18-1.78-.04-2.12-.6-.22-.43-.12-.85.26-1.2Z" fill="#b33750"/>

        <!-- Nền tuyết, lá thông và quả tầm xuân. -->
        <path d="M25 75.2c12.4-1.82 20.9-.84 30.8-2.52 18-3.05 38.92-.38 62.96-1.64 19.46-1.02 44.97-3.2 72.33 1.67l10.2 2.28c-41.4-1.86-57.04 1.59-86.79 1.23-29.93-.37-51.98.45-89.5-1.02Z" fill="url(#pa10-scene-bank)"/>
        <path d="M34 74.5c29.6-1.74 33.3-1.14 49.2-2.12m72.5-.44c20.5-1.3 29.4-.61 40.6 1.82" fill="none" stroke="#ffffff" stroke-width=".9" stroke-linecap="round"/>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M153.5 68.5c14-7.1 24.9-20.85 42.58-28.48m-32.89 24.01c9.66 1.53 18.85.61 30.03-1.72m-25.99-1.78c3.36-6.36 6.06-12.28 7.88-19.5" stroke="#496757" stroke-width=".94"/>
          <path d="M166.3 60.91c2.03-4.41 3.12-10.14 2.42-15.16m.33 12.76c2.57-5.44 4.08-11.41 4.13-16.73m-.69 13.34c3.11-5.99 5.89-10.23 7.52-14.55m-4.18 11.39c3.82-5.53 7.49-9.22 10.82-12.41m-7.15 9.46c4.77-4.84 8.28-7.58 12.3-9.98m-8.86 7.89 13.56-4.16m-16.75 6.32c6.49-1.4 11.6-1.61 15.12-1.43m-17.85 4.08c5.84-.41 9.67-.19 13.99.46m-17.63 2.74c4.85.13 8.96.87 11.93 1.87m-14.76.86c4.88.18 7.47.86 10.7 1.97" stroke="#43775e" stroke-width="1.05"/>
          <path d="M166.17 63c3.1-.54 5.73-1.75 8.45-3.5m-4.88 4.86c4.23-.63 7.53-2.11 10.73-3.6m-6.71 3.8c4.24-.26 8.65-.66 12.95-2.95m-7.03 2.96c3.36.66 6.3.73 9.04.56m-5.26-.98c4.13-.03 8.34.61 10.64 1.31" stroke="#739d79" stroke-width=".85"/>
          <path d="M169 66.5c7.09-3.87 11.67-7.64 14.63-11.54m-4.3 5.03 5.69-.1m-3.65-2.18 1.28-5.36" stroke="#87624d" stroke-width=".72"/>
        </g>
        <g fill="url(#pa10-scene-ruby)" stroke="#8d3248" stroke-width=".31">
          <ellipse cx="183.86" cy="54.9" rx="2.12" ry="2.77" transform="rotate(36 183.86 54.9)"/>
          <ellipse cx="182.45" cy="52.5" rx="1.64" ry="2.11" transform="rotate(8 182.45 52.5)"/>
          <ellipse cx="186.42" cy="59.74" rx="2.43" ry="1.68" transform="rotate(-13 186.42 59.74)"/>
        </g>
        <g fill="#f2aba1" opacity=".9">
          <ellipse cx="184.31" cy="53.7" rx=".5" ry=".7" transform="rotate(34 184.31 53.7)"/>
          <circle cx="182.66" cy="51.54" r=".46"/>
          <ellipse cx="187.05" cy="59.26" rx=".69" ry=".43"/>
        </g>

        <!-- Người tuyết với mũ nỉ nghiêng và khăn len đỏ rượu. -->
        <g fill="none" stroke="#815f4d" stroke-width="1.22" stroke-linecap="round">
          <path d="M98.4 55.18c-3.49-.62-6.57-2.64-9.2-5.12m4.41 3.01-.8-4.34"/>
          <path d="M125.32 54.13c4.92-1.07 7.65-4.2 10.13-7.13m-4.43 4.41 1.03-4.49"/>
        </g>
        <ellipse cx="112.17" cy="72.23" rx="17.3" ry="1.82" fill="#5b89af" opacity=".19"/>
        <path d="M112.57 43.7c-9.78-.25-17.96 6.63-18.11 15.23-.16 8.79 8.16 13.33 18.71 13.31 10.69-.02 18.3-4.1 18.3-13.04 0-8.41-8.28-15.24-18.9-15.5Z" fill="url(#pa10-scene-snow)" stroke="#b8c0cf" stroke-width=".57"/>
        <path d="M99.01 60.34c.64 4.16 3.61 6.69 7.99 7.62" fill="none" stroke="#fff" stroke-opacity=".83" stroke-width=".98" stroke-linecap="round"/>
        <path d="M111.76 25.85c-7.96.12-13.51 5.3-13.39 11.57.13 6.58 6.12 10.26 13.76 10.02 7.42-.23 13.81-4.29 13.67-10.72-.15-6.85-6.67-11-14.04-10.87Z" fill="url(#pa10-scene-snow)" stroke="#bcc4d0" stroke-width=".58"/>
        <path d="M106.13 30.15c-2.55 1.06-4.08 3.08-4.5 5.29" fill="none" stroke="#fff" stroke-width=".96" stroke-linecap="round"/>
        <g transform="rotate(-13 110 27)">
          <path d="M102.2 26.64l1.15-11.22c.15-1.25.88-1.77 1.93-1.66l12.1 1.27c1.13.12 1.62.81 1.61 1.82l-.22 9.98Z" fill="url(#pa10-scene-hat)" stroke="#2a2432" stroke-width=".54"/>
          <path d="m104.6 15.55-1 8.8m2.21-8.92 9.28.99" fill="none" stroke="#a98a93" stroke-opacity=".57" stroke-width=".6" stroke-linecap="round"/>
          <path d="m102.53 23.1 16.32.78-.11 3.37-16.48-.51Z" fill="url(#pa10-scene-ruby)"/>
          <path d="m103.46 24.01 14.63.8" fill="none" stroke="#ea9b96" stroke-opacity=".78" stroke-width=".5"/>
          <path d="M98.53 26.63c4.83-.44 12.93-.47 23.37 1.07 1.03.15 1.12 1.26.12 1.54-3.45.96-19.65 1.17-24.23-.94-.86-.39-.51-1.55.74-1.67Z" fill="url(#pa10-scene-hat)"/>
          <path d="M98.16 27.79c4.62 1.55 13.72 1.42 19.82 1.04" fill="none" stroke="#b4959b" stroke-opacity=".6" stroke-width=".43" stroke-linecap="round"/>
        </g>
        <ellipse cx="106.88" cy="39.78" rx="2.3" ry="1.13" fill="#ee96a0" opacity=".54"/>
        <ellipse cx="121.18" cy="39.1" rx="1.75" ry=".93" fill="#eb96a1" opacity=".44"/>
        <g fill="#483940">
          <ellipse cx="110.75" cy="35.69" rx=".86" ry="1.03"/>
          <ellipse cx="118.11" cy="34.89" rx=".83" ry="1.04"/>
          <circle cx="111.83" cy="42.46" r=".45"/>
          <circle cx="113.83" cy="43.17" r=".49"/>
          <circle cx="116.21" cy="42.89" r=".47"/>
          <circle cx="118.23" cy="41.79" r=".42"/>
          <circle cx="113.7" cy="57.26" r="1.13"/>
          <circle cx="113.45" cy="63.42" r=".96"/>
        </g>
        <path d="M115.45 37.02c2.42-.52 6.34-.86 7.87-.35-1.33 1.1-4.99 2.1-7.57 2.3-.91.13-1.24-1.52-.3-1.95Z" fill="#dc7946"/>
        <path d="m116.4 37.35 4.37-.61" fill="none" stroke="#ffc08c" stroke-width=".45" stroke-linecap="round"/>
        <path d="M116.42 47.49c3.17-.35 5.57.29 6.49 2.53.93 2.24 1.06 6.64 3 9.98l-5.61 1.55c-1.35-3.61-1.19-7.24-3.88-14.06Z" fill="url(#pa10-scene-ruby)" stroke="#872944" stroke-width=".47"/>
        <path d="m120.63 60.67.78 2m.65-2.37.75 1.98m.66-2.36.8 1.96m.63-2.33.79 1.85" fill="none" stroke="#a43c54" stroke-width=".67" stroke-linecap="round"/>
        <path d="M99.99 44.94c5.63 2.49 15.78 2.58 23.4-.94.87-.4 1.84.26 1.71 1.3-.13 1.14-.85 2.05-1.84 2.54-8.71 4.25-19.37 3.76-23.26 1.35-1.32-.82-1.51-3.17-.01-4.25Z" fill="url(#pa10-scene-ruby)" stroke="#8b2b46" stroke-width=".43"/>
        <path d="M101 46.29c5.11 2.37 15.26 2.29 22.61-1.23m-22.56 3.12.38-1.1m2.46 1.97.45-1.43m2.58 1.93.39-1.36m2.87 1.61.34-1.42m2.91 1.21.31-1.35m2.91.76.27-1.33m3.02.43.21-1.3" fill="none" stroke="#f5a6a5" stroke-opacity=".72" stroke-width=".51" stroke-linecap="round"/>

        <!-- Quà xanh thông, đỏ ruby và kem vàng. -->
        <g>
          <path d="m136 50.54 15.92.46-.59 19.6-16.49-.2Z" fill="url(#pa10-scene-pine)" stroke="#346253" stroke-width=".51"/>
          <path d="m151.92 51 7.28-3.18-.5 19.44-7.37 3.34Z" fill="#265b4d" stroke="#346253" stroke-width=".47"/>
          <path d="m135.05 49.2 7.1-3.66 17.97.93-7.64 3.85Z" fill="#80a489" stroke="#4f795f" stroke-width=".44"/>
          <path d="m135.05 49.2 17.43 1.12-.12 3.19-17.57-.6Z" fill="#619478"/>
          <path d="m152.48 50.32 7.64-3.85-.09 3.24-7.67 3.8Z" fill="#397259"/>
          <path d="m143.59 49.73 2.63.19-.52 20.65-2.71-.04Z" fill="url(#pa10-scene-gold)"/>
          <path d="m143.59 49.73 7.75-3.73 2.5.13-7.62 3.79Z" fill="#ead18a"/>
          <path d="M145.05 49.45c-4.98.63-7.34-3.36-5.41-4.04 1.93-.69 4.66 1.63 5.41 4.04Zm.06-.07c.96-3.12 3.75-5.7 5.5-4.92 1.55.69-.61 3.96-5.5 4.92Z" fill="none" stroke="#bd8439" stroke-width=".82"/>
          <path d="M145.05 48.94c-4.55.39-6.17-2.66-4.98-3.1 1.72-.59 3.9 1.22 4.98 3.1Zm.37-.21c1.01-2.44 3.49-4.53 4.79-4.03.98.38-.92 2.87-4.79 4.03Z" fill="none" stroke="#ffe4a1" stroke-width=".53"/>
        </g>
        <g>
          <path d="m155.13 59.48 19.1.7.1 12.73-19.59-.46Z" fill="url(#pa10-scene-ruby)" stroke="#943a4d" stroke-width=".5"/>
          <path d="m174.23 60.18 5.19-2.87.31 12.75-5.4 2.85Z" fill="#793147" stroke="#943a4d" stroke-width=".47"/>
          <path d="m154.26 57.38 5.57-2.96 20.08 1-5.06 3.09Z" fill="#d67578" stroke="#a64556" stroke-width=".44"/>
          <path d="m154.26 57.38 20.59 1.13-.08 2.74-20.63-.74Z" fill="#b54c60"/>
          <path d="m174.85 58.51 5.06-3.09.11 2.75-5.25 3.08Z" fill="#9b3653"/>
          <path d="m163.19 57.88 2.72.13-.13 14.72-2.72-.09Z" fill="url(#pa10-scene-gold)"/>
          <path d="m163.19 57.88 5.18-3.04 2.78.12-5.24 3.05Z" fill="#efdb9b"/>
          <path d="M164.58 57.41c-3.32-.33-6.11-2.5-4.73-3.63 1.22-1 3.74.79 4.73 3.63Zm.08-.18c1.3-2.99 3.75-4.37 5.01-3.61 1.13.69-1.55 2.89-5.01 3.61Z" fill="none" stroke="#f3d28a" stroke-width=".76"/>
        </g>
        <g>
          <path d="m78.91 59.14 18.73.58-.4 13.42-19.41-.25Z" fill="url(#pa10-scene-ivory)" stroke="#b68a56" stroke-width=".5"/>
          <path d="m97.64 59.72 5.94-2.64-.22 13.08-6.12 2.98Z" fill="#bf925a" stroke="#b48a58" stroke-width=".46"/>
          <path d="m78 57.21 6.08-2.89 20.05.7-6 3.06Z" fill="#fff3ce" stroke="#c9a16d" stroke-width=".44"/>
          <path d="m78 57.21 20.13.87-.2 3.06-20.12-.62Z" fill="#edce98"/>
          <path d="m98.13 58.08 6-3.06-.1 3.06-6.1 3.06Z" fill="#cba56e"/>
          <path d="m86.35 57.58 2.76.11-.76 15.32-2.71.01Z" fill="url(#pa10-scene-ruby)"/>
          <path d="m86.35 57.58 6.18-2.98 2.62.1-6.04 2.99Z" fill="#ba5569"/>
          <path d="M87.71 57.15c-3.71.04-6.28-2.86-4.8-3.84 1.42-.95 3.97 1.23 4.8 3.84Zm.08-.08c1.39-2.79 4.05-4.01 5.25-3.18 1.15.81-1.56 2.78-5.25 3.18Z" fill="none" stroke="#b14a61" stroke-width=".86"/>
          <path d="M80.18 62.43c1.12.07 2.18.13 3.22.11" fill="none" stroke="#fff5d3" stroke-width=".52" stroke-linecap="round"/>
        </g>
        <path d="M45.6 70.64c2.6-.36 5.19-.48 7.78-.38m131.7 3.54 3.13.09" fill="none" stroke="#a9c8e4" stroke-opacity=".76" stroke-width=".59" stroke-linecap="round"/>
      </symbol>
  `;

  const snowRidgeArtwork = `
    <path transform="translate(0 1.2)" d="M1.5 13C6 10.7 8.3 8.3 14 7.7 21 7 22.3 4.5 29 3.9 36 3.3 39.2 1 47 1
      c7.9 0 11.9 2.2 18.2 2.7 7.1.6 12-1 18.5-.1 7 .9 10.6 3.5 18.2 3.9
      9.4.5 16.8-.1 25.6 1.6 7 1.3 11.7 2 14.5 2.3-8.1 1-19 .1-31 .6
      -14.2.6-20.2.1-29 .4-10 .4-14.4-.2-23 .3-10 .6-18 .3-26.6.1
      -9.3-.2-14.1.1-20.4.7-4.2.4-7.8.5-10.5-.5Z" fill="#7a94ad" opacity=".24"/>
    <path d="M1.5 13C6 10.7 8.3 8.3 14 7.7 21 7 22.3 4.5 29 3.9 36 3.3 39.2 1 47 1
      c7.9 0 11.9 2.2 18.2 2.7 7.1.6 12-1 18.5-.1 7 .9 10.6 3.5 18.2 3.9
      9.4.5 16.8-.1 25.6 1.6 7 1.3 11.7 2 14.5 2.3-8.1 1-19 .1-31 .6
      -14.2.6-20.2.1-29 .4-10 .4-14.4-.2-23 .3-10 .6-18 .3-26.6.1
      -9.3-.2-14.1.1-20.4.7-4.2.4-7.8.5-10.5-.5Z"
      fill="url(#ni-snow-pillow)" stroke="#D1E1ED" stroke-width=".48" vector-effect="non-scaling-stroke"/>
    <path d="M2 13c8.4-.7 14.2-2 23.8-2.2 12.2-.4 21.7 1.3 33.1.1
      9.7-1 14.1.4 23.6-.2 8.5-.6 17.1.6 29-.1 11.8-.7 22.2 1.1 30.5.8
      -8.1 1-19 .1-31 .6-14.2.6-20.2.1-29 .4-10 .4-14.4-.2-23 .3
      -10 .6-18 .3-26.6.1-9.3-.2-14.1.1-20.4.7-4.2.4-7.8.5-10-.5Z"
      fill="#C5D9EB" opacity=".9"/>
    <path d="M17 8.3c8-1.2 10.1-3.1 17.7-3.5m2.4-.5c3.4-1.1 7.2-1.9 11.4-1.6
      m30.2 2.1c6.9-.7 11.2 1 16.1 2.5" fill="none" stroke="#FFFFFF"
      stroke-width="1" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
  `;

  const SNOW_TAU = Math.PI * 2;
  const SPRITE_KEYS = ['micro_puff', 'soft_puff', 'star', 'crystal_sm', 'crystal_lg'];
  const SNOW_LAYERS = [
    {
      cutoff: 0.42, depth: [0, 0.24], diameter: [3.8, 6.0],
      opacity: [0.30, 0.46], speed: [12, 19], wind: [0.34, 0.52],
      amp1: [1.4, 3.2], amp2: [0.5, 1.0],
      freq1: [0.85, 1.25], freq2: [1.65, 2.55],
      lift: 0.035, centering: 0.38, rock: 0
    },
    {
      cutoff: 0.76, depth: [0.25, 0.54], diameter: [6.0, 9.5],
      opacity: [0.38, 0.55], speed: [19, 29], wind: [0.54, 0.76],
      amp1: [3.0, 5.4], amp2: [0.9, 1.8],
      freq1: [0.68, 1.08], freq2: [1.60, 2.40],
      lift: 0.060, centering: 0.33, rock: 0
    },
    {
      cutoff: 0.93, depth: [0.55, 0.77], diameter: [8.0, 11.8],
      opacity: [0.40, 0.55], speed: [25, 36], wind: [0.72, 0.94],
      amp1: [4.6, 7.6], amp2: [1.4, 2.7],
      freq1: [0.53, 0.90], freq2: [1.26, 1.95],
      lift: 0.085, centering: 0.29, rock: 0.11
    },
    {
      cutoff: 1.00, depth: [0.78, 1.00], diameter: [10.0, 13.5],
      opacity: [0.44, 0.61], speed: [30, 44], wind: [0.87, 1.13],
      amp1: [6.1, 10.0], amp2: [1.9, 3.4],
      freq1: [0.42, 0.79], freq2: [1.00, 1.72],
      lift: 0.115, centering: 0.26, rock: 0.18
    }
  ];
  const snowWindSamples = new Float32Array(5);

  let contentObserver = null;
  let contentMutationRaf = 0;
  let footerObserver = null;
  let audioUnsubscribe = null;
  let notebookSnow = null;
  let notebookSnowObserver = null;
  let notebookMeasureRaf = 0;
  let mobileSnowManuallyToggled = false;
  let snowEnabled = readSnowEnabled();
  let snowRaf = 0;
  let snowPreviousFrameMs = -1;
  let snowSimulationSec = 0;
  let snowClockSec = 0;
  let snowSpriteCache = null;
  let activeSnowDpr = 1;
  let snowCtxFailed = false;
  let reducedMotionMql = null;
  let reducedMotionListener = null;
  let snowLifecycleBound = false;
  let snowScrollPaused = false;
  let snowScrollResumeTimer = 0;
  let lastSnowScrollAt = 0;
  let snowSurfaceObserver = null;
  let cachedLoginScreen = null;
  let dashboardSnowCanvas = null;
  let lastSnowSurface = '';
  let cachedDocScrollX = 0;
  let cachedDocScrollY = 0;
  let cachedSnowVw = 1280;
  let cachedSnowVh = 720;
  let cachedNotebookPage = null;
  let cachedOnNotebook = false;
  let cachedSvgDefs = null;

  function refreshSnowViewportCache() {
    cachedSnowVw = win.innerWidth || doc.documentElement.clientWidth || cachedSnowVw || 1280;
    cachedSnowVh = win.innerHeight || doc.documentElement.clientHeight || cachedSnowVh || 720;
    activeSnowDpr = Math.min(win.devicePixelRatio || 1, SNOW_CANVAS_MAX_DPR);
  }

  function refreshNotebookActiveCache() {
    if (!cachedNotebookPage || !cachedNotebookPage.isConnected) {
      cachedNotebookPage = notebookSnow?.page || doc.getElementById('personalWorkspacePageView') || null;
    }
    cachedOnNotebook = Boolean(cachedNotebookPage && !cachedNotebookPage.classList.contains('hidden') && !cachedNotebookPage.hasAttribute('hidden'));
  }
  const surfaceParticleCache = new Map();
  const hatHosts = new Map();
  const headerSceneObservers = new Map();
  const headerSceneRafs = new Map();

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
    const existing = doc.getElementById('niSvgDefs');
    if (existing) {
      cachedSvgDefs = existing;
      return;
    }
    const svg = createSvg('', '', sharedArtwork);
    svg.id = 'niSvgDefs';
    svg.style.position = 'absolute';
    svg.style.width = '0';
    svg.style.height = '0';
    svg.style.overflow = 'hidden';
    doc.body.prepend(svg);
    cachedSvgDefs = svg;
  }

  function syncHeaderSceneLayout(header, strip, leftBlock, rightBlock) {
    if (!leftBlock || !rightBlock || headerSceneObservers.has(header) ||
        typeof win.ResizeObserver !== 'function') return;

    let lastLayoutSig = '';
    const update = () => {
      headerSceneRafs.delete(header);
      if (!header.isConnected) return;

      const bounds = header.getBoundingClientRect();
      const left = leftBlock.getBoundingClientRect();
      const right = rightBlock.getBoundingClientRect();
      let rowTop = Math.max(left.top, right.top);
      let rowBottom = Math.min(left.bottom, right.bottom);

      for (const action of rightBlock.children) {
        const rect = action.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        rowTop = Math.max(rowTop, rect.top);
        rowBottom = Math.min(rowBottom, rect.bottom);
      }

      const margin = 12;
      const baseWidth = 195 + 10 + 170;
      const minPairScale = 0.64;
      const maxPairScale = (68 * 179) / (170 * 78);

      let mode = 'hidden';
      let scale = 0;
      let center = 0;

      if (bounds.width >= 640 && bounds.height >= 62 &&
          left.width && right.width && rowTop < rowBottom) {
        const available = Math.max(0, right.left - left.right - 2 * margin);
        const pairScale = Math.min(available / baseWidth, maxPairScale);

        if (pairScale >= minPairScale) {
          mode = pairScale >= maxPairScale - 0.001 ? 'full' : 'compact';
          scale = pairScale;
        } else if (available >= 215) {
          mode = 'greeting-only';
          scale = 1;
        } else if (available >= 175) {
          mode = 'scene-only';
          scale = maxPairScale;
        }

        const minCenter = left.right + margin + (baseWidth * scale) / 2;
        const maxCenter = right.left - margin - (baseWidth * scale) / 2;
        const headerCenterViewport = bounds.left + bounds.width / 2;
        const chosenViewportCenter = (mode === 'full' || mode === 'compact') && minCenter <= maxCenter
          ? Math.min(maxCenter, Math.max(minCenter, headerCenterViewport))
          : (left.right + right.left) / 2;
        center = chosenViewportCenter - bounds.left - (header.clientLeft || 0);
      }

      const centerCss = center.toFixed(1);
      const scaleCss = scale.toFixed(4);
      const sig = mode === 'hidden' ? 'hidden' : [mode, centerCss, scaleCss].join(':');
      if (sig === lastLayoutSig) return;
      lastLayoutSig = sig;

      strip.removeAttribute('data-ni-strip-mode');
      strip.dataset.niFit = mode;

      if (mode === 'hidden') {
        strip.setAttribute('data-ni-scene-hidden', '1');
        strip.style.removeProperty('--ni-fit-center');
        strip.style.removeProperty('--ni-fit-scale');
        header.style.removeProperty('--ni-glow-x');
        return;
      }

      strip.style.setProperty('--ni-fit-center', centerCss + 'px');
      strip.style.setProperty('--ni-fit-scale', String(scale));
      header.style.setProperty('--ni-glow-x', centerCss + 'px');
      strip.removeAttribute('data-ni-scene-hidden');
    };

    const scheduleUpdate = () => {
      if (headerSceneRafs.has(header)) return;
      headerSceneRafs.set(header, win.requestAnimationFrame(update));
    };

    const observer = new win.ResizeObserver(scheduleUpdate);
    headerSceneObservers.set(header, observer);
    [header, leftBlock, rightBlock, ...rightBlock.children]
      .forEach(el => observer.observe(el, { box: 'border-box' }));
    update();
  }

  function mountHeader(header, logo, hostType) {
    if (!header) return;

    const strip = addDecoration(header, 'ni-header-strip', () => {
      const decoration = createDecoration('ni-header-strip');
      decoration.setAttribute('data-ni-scene-hidden', '1');

      const greeting = createDecoration('ni-n2-greeting');
      greeting.lang = 'en';
      const lockup = createDecoration('ni-n2-lockup');
      lockup.innerHTML = `
        <div class="ni-n2-top"></div>
        <div class="ni-n2-bottom">
          <span>HAPPY NEW YEAR</span><span class="ni-n2-divider"></span><span class="ni-n2-year">2027</span>
        </div>`;
      lockup.querySelectorAll('*').forEach(markDecoration);
      lockup.querySelector('.ni-n2-top').append(
        createSymbolSvg('ni-n2-wordmark', '0 0 407 67', 'ni-n2-merry-christmas')
      );
      lockup.querySelector('.ni-n2-bottom').prepend(
        createSymbolSvg('ni-n2-amp', '0 0 54 54', 'ni-n2-ampersand')
      );
      greeting.append(lockup);
      decoration.append(greeting,
        createSymbolSvg('ni-header-scene', '0 0 179 78', 'pa10-festive-scene', 'xMidYMid meet'));
      return decoration;
    });
    const isNotebook = hostType === 'notebook';
    const leftBlock = header.querySelector(isNotebook ? ':scope > div:first-of-type' : ':scope > #headerUserProfileButton');
    const rightBlock = isNotebook
      ? header.querySelector(':scope > [data-pw-part="header-actions"]')
      : header.querySelector('#headerActionsDropdownWrapper')?.parentElement;
    syncHeaderSceneLayout(header, strip, leftBlock, rightBlock);

    if (!logo) return;
    if (!hatHosts.has(logo)) hatHosts.set(logo, logo.getAttribute(HAT_HOST));
    logo.setAttribute(HAT_HOST, hostType);
    addDecoration(logo, 'ni-santa-hat',
      () => createSymbolSvg('ni-santa-hat', '0 0 48 32', 'ni-santa-hat'));
  }

  function mountSnowBackdrop() {
    // Removed full-screen bokeh SVG backdrop in v340 to keep scrolling free of extra fixed compositing layers.
    return null;
  }

  function addSnowRidges(card, withMiddle = false) {
    if (!card) return;
    const sides = withMiddle ? ['left', 'right', 'middle'] : ['left', 'right'];
    for (const side of sides) {
      if (card.querySelector(':scope > .ni-snow-ridge[data-ni-snow-side="' + side + '"]' + DECORATION)) continue;
      const ridge = createSvg('ni-snow-ridge', '0 0 144 16', snowRidgeArtwork, 'none');
      ridge.dataset.niSnowSide = side;
      card.appendChild(ridge);
    }
  }

  function mountDashboardSnowRidges(workspace) {
    if (!workspace) return;
    const middleCards = '#mainPeriodFilterContainer, #matrixCard, #activityRhythmCard';
    workspace.querySelectorAll(middleCards + ', #deptLeaderboardCard, #progressCompetitionCard')
      .forEach(card => addSnowRidges(card, card.matches(middleCards)));
  }

  function mountNotebookSnowRidges() {
    doc.querySelectorAll('#pwSummaryCardGrid > button').forEach(card => addSnowRidges(card));
    addSnowRidges(doc.querySelector('#pwItemsList > .pw-table-columns:not(.pw-task-row)'));
  }

  function isMobileOrTabletDevice() {
    try {
      if (typeof win.isMobileOrTabletClient === 'function') return Boolean(win.isMobileOrTabletClient());
      if (doc.documentElement && (doc.documentElement.classList.contains('mobile-tablet-client') || doc.documentElement.getAttribute('data-device-motion') === 'static')) {
        return true;
      }
      const ua = (win.navigator?.userAgent || win.navigator?.vendor || win.opera || '').toLowerCase();
      const isWindows = /windows nt|windows/i.test(ua) && !/windows phone/i.test(ua);
      const isMacDesktop = /macintosh|mac os x/i.test(ua) && !/iphone|ipad|ipod|android|mobile/i.test(ua) && !(win.navigator?.platform === 'MacIntel' && (win.navigator?.maxTouchPoints || 0) > 1);
      const isLinuxPC = /linux/i.test(ua) && !/android/i.test(ua);
      if (isWindows || isMacDesktop || isLinuxPC) return false;
      if (/ipad|iphone|ipod|android|mobile|tablet|silk|kindle|blackberry|bb10|rim|windows phone|opera mini/i.test(ua)) return true;
      if (win.navigator?.platform === 'MacIntel' && (win.navigator?.maxTouchPoints || 0) > 1) return true;
      const isTouch = ('ontouchstart' in win) || ((win.navigator?.maxTouchPoints || 0) > 0);
      const isMobileScreen = (win.innerWidth <= 850 && win.innerHeight <= 1024) || (win.screen && win.screen.width <= 850);
      return isTouch && isMobileScreen;
    } catch {
      return false;
    }
  }

  function readSnowEnabled() {
    if (isMobileOrTabletDevice()) return false;
    try {
      return win.localStorage.getItem(SNOW_STORAGE_KEY) !== 'false';
    } catch {
      return true;
    }
  }

  function isSnowEnabled() {
    return snowEnabled;
  }

  function updateSnowToggle(button) {
    const action = snowEnabled ? 'Tắt' : 'Bật';
    const tooltip = action + ' hiệu ứng tuyết rơi';
    button.setAttribute('aria-pressed', String(snowEnabled));
    button.setAttribute('aria-label', tooltip);
    button.setAttribute('data-tooltip', tooltip);
    button.querySelector('.ni-snow-toggle-label').textContent = action + ' tuyết rơi';
  }

  function syncSnowState() {
    [doc.documentElement, doc.body].forEach(root => {
      if (snowEnabled) root?.removeAttribute(SNOW_ATTRIBUTE);
      else root?.setAttribute(SNOW_ATTRIBUTE, 'off');
    });
    doc.querySelectorAll('.ni-snow-toggle[data-ni-snow-toggle="1"]' + DECORATION).forEach(updateSnowToggle);
  }

  function readAudioState() {
    const ctrl = win.NoelAudioController;
    if (ctrl && typeof ctrl.getState === 'function') return ctrl.getState();
    return { wanted: false, status: 'paused', playing: false, loading: false, hasAudio: false, currentTime: 0 };
  }

  function isMusicPlaying() {
    return readAudioState().playing;
  }

  function toggleMusic() {
    const ctrl = win.NoelAudioController;
    if (!ctrl || typeof ctrl.toggle !== 'function') return Promise.resolve({ ok: false });
    const willPlay = !ctrl.isWanted();
    return Promise.resolve(ctrl.toggle()).then(res => {
      if (typeof win.showToast === 'function') {
        if (willPlay && res && res.ok === false) {
          win.showToast('Không thể phát nhạc Giáng sinh lúc này', true);
        } else {
          win.showToast(willPlay ? 'Đã bật nhạc Giáng sinh' : 'Đã tắt nhạc Giáng sinh');
        }
      }
      return res;
    });
  }

  function updateMusicToggle(button, audioState = readAudioState()) {
    const isWanted = Boolean(audioState && audioState.wanted);
    const stateName = (audioState && audioState.status) || 'paused';
    const isBlocked = stateName === 'blocked';
    const action = isWanted ? 'Tắt' : 'Bật';
    const tooltip = isBlocked
      ? 'Chạm hoặc nhấn phím để bật nhạc'
      : ((stateName === 'loading' || stateName === 'waiting')
        ? 'Đang tải nhạc Giáng sinh...'
        : action + ' nhạc Giáng sinh');
    button.setAttribute('aria-pressed', String(isWanted));
    button.setAttribute('aria-label', isBlocked ? 'Chạm để bật nhạc Giáng sinh' : 'Nhạc Giáng sinh');
    button.setAttribute('data-tooltip', tooltip);
    button.setAttribute('data-ni-music-state', stateName);
    const labelEl = button.querySelector('.ni-music-toggle-label');
    if (labelEl) {
      labelEl.textContent = isBlocked
        ? 'Chạm bật nhạc'
        : ((stateName === 'loading' || stateName === 'waiting')
          ? 'Đang tải nhạc...'
          : (isWanted ? 'Tắt nhạc Noel' : 'Nhạc Giáng sinh'));
    }
  }

  function syncMusicControls(audioState = readAudioState()) {
    doc.querySelectorAll('.ni-music-toggle[data-ni-music-toggle="1"]' + DECORATION)
      .forEach(btn => updateMusicToggle(btn, audioState));
  }

  function applyMobileEntryStaticMode() {
    if (!isMobileOrTabletDevice()) return;
    mobileSnowManuallyToggled = false;
    snowEnabled = false;
    cancelNotebookClipMeasure();
    stopSnowLoop();
    clearSurfaceCanvas(dashboardSnowCanvas, 'dashboard');
    clearSurfaceCanvas(notebookSnow?.canvas, 'notebook');
    if (isMounted()) syncSnowState();
  }

  function resetMobileEntryStaticState() {
    mobileSnowManuallyToggled = false;
    if (isMobileOrTabletDevice()) {
      applyMobileEntryStaticMode();
    }
  }

  function setSnowEnabled(enabled, options = {}) {
    const isMobile = isMobileOrTabletDevice();
    snowEnabled = Boolean(enabled);
    if (isMobile) {
      mobileSnowManuallyToggled = Boolean(options && options.userInitiated) || true;
    } else {
      try {
        win.localStorage.setItem(SNOW_STORAGE_KEY, String(snowEnabled));
      } catch {
        // Keep the current session's preference when persistent storage is unavailable.
      }
    }
    if (isMounted()) syncSnowState();
    if (snowEnabled) {
      scheduleNotebookClipMeasure();
      syncSnowLoop();
    } else {
      cancelNotebookClipMeasure();
      stopSnowLoop();
    }
  }

  function createSnowToggleButton() {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ni-snow-toggle';
    button.dataset.niEl = '1';
    button.dataset.niSnowToggle = '1';

    const icon = createSvg('ni-snow-toggle-icon', '0 0 24 24', `
      <use href="#ni-crystal" x="1" y="1" width="22" height="22"/>
      <g class="ni-snow-toggle-slash" fill="none" stroke-linecap="round">
        <path class="ni-snow-toggle-slash-gap" d="M4 4l16 16" stroke-width="4"/>
        <path d="M4 4l16 16" stroke="currentColor" stroke-width="1.65"/>
      </g>
    `);
    const dot = doc.createElement('span');
    dot.className = 'ni-snow-toggle-dot';
    dot.setAttribute('aria-hidden', 'true');
    const label = doc.createElement('span');
    label.className = 'ni-snow-toggle-label';
    label.setAttribute('aria-hidden', 'true');
    button.append(icon, dot, label);
    updateSnowToggle(button);
    button.addEventListener('click', () => {
      setSnowEnabled(!snowEnabled, { userInitiated: true });
      if (typeof win.showToast === 'function') {
        win.showToast(snowEnabled ? 'Đã bật hiệu ứng tuyết rơi' : 'Đã tắt hiệu ứng tuyết rơi');
      }
    });
    return button;
  }

  function createMusicToggleButton() {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ni-music-toggle';
    button.dataset.niEl = '1';
    button.dataset.niMusicToggle = '1';

    const icon = createSvg('ni-music-toggle-icon', '0 0 24 24', `
      <path d="M9 18V5.5l10-2v11.5" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9 9.5l10-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="6.5" cy="18" r="2.6" fill="none" stroke="currentColor" stroke-width="1.85"/>
      <circle cx="16.5" cy="16" r="2.6" fill="none" stroke="currentColor" stroke-width="1.85"/>
    `);
    const bars = doc.createElement('span');
    bars.className = 'ni-music-bars';
    bars.setAttribute('aria-hidden', 'true');
    bars.append(doc.createElement('i'), doc.createElement('i'), doc.createElement('i'));

    const unlockDot = doc.createElement('span');
    unlockDot.className = 'ni-music-unlock-dot';
    unlockDot.setAttribute('aria-hidden', 'true');

    const label = doc.createElement('span');
    label.className = 'ni-music-toggle-label';
    label.setAttribute('aria-hidden', 'true');

    button.append(icon, bars, unlockDot, label);
    updateMusicToggle(button);
    button.addEventListener('click', () => {
      toggleMusic();
    });
    return button;
  }

  function mountAtmosphereControls(host, before = null) {
    if (!host) return;
    if (host.querySelector(':scope > .ni-atmosphere-controls' + DECORATION)) return;
    const group = doc.createElement('div');
    group.className = 'ni-atmosphere-controls';
    group.dataset.niEl = '1';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Hiệu ứng Giáng sinh');
    group.append(createSnowToggleButton(), createMusicToggleButton());
    const isHeaderActions = host.parentElement?.matches(
      '#mainAppHeader, #personalWorkspacePageView [data-pw-part="header"]'
    );
    host.insertBefore(group, isHeaderActions ? null : before);
  }

  function snowRange(bounds, t) {
    return bounds[0] + (bounds[1] - bounds[0]) * t;
  }

  function snowClamp01(value) {
    return Math.max(0, Math.min(1, value));
  }

  function snowSmoothstep(value) {
    const u = snowClamp01(value);
    return u * u * (3 - 2 * u);
  }

  function updateSnowWind(clockSec) {
    const bias = 2.7 + 3.1 * Math.sin(clockSec * 0.073 + 1.4);
    const gust = clockSec * 0.23;
    const eddy = clockSec * 0.51 + 0.8;

    for (let i = 0; i < snowWindSamples.length; i++) {
      const u = i * 0.25;
      snowWindSamples[i] = bias
        + 6.0 * Math.sin(gust + 2.1 * u)
        + 2.6 * Math.sin(eddy - 3.0 * u);
    }
  }

  function buildSnowSpriteCache() {
    if (snowSpriteCache) return snowSpriteCache;

    // Nominal diameter, box, inner glow, rim, transparent halo edge.
    const specs = [
      [6, 12, '#edf7ff', '#94bcdfb8', '#a9cdeb00'],
      [9, 16, '#f1f8ff', '#8eb8debf', '#afd0ed00'],
      [12, 20, '#a3c9e94c', '#7baad3c9', '#a3c9e900'],
      [13, 22, '#add0ed45', '#79a8d4cc', '#add0ed00'],
      [17, 28, '#a7cbea4a', '#729fcbd1', '#a7cbea00']
    ];

    const ss = SPRITE_SUPERSAMPLE;
    snowSpriteCache = specs.map(([nominal, box, glow, rim, edge], kind) => {
      const canvas = doc.createElement('canvas');
      canvas.width = canvas.height = Math.max(1, Math.ceil(box * ss));
      const ctx = canvas.getContext('2d');
      if (!ctx) return { canvas: null, nominal, box, key: SPRITE_KEYS[kind] };

      const center = (box * ss) * 0.5;
      ctx.setTransform(ss, 0, 0, ss, center, center);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const r = nominal * 0.5;
      const haloRadius = r * (kind < 2 ? 1.08 : 1.32);
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloRadius);

      if (kind < 2) {
        halo.addColorStop(0, '#ffffff');
        halo.addColorStop(0.46, glow);
        halo.addColorStop(0.77, rim);
      } else {
        halo.addColorStop(0, glow);
        halo.addColorStop(0.54, glow);
      }
      halo.addColorStop(1, edge);
      ctx.fillStyle = halo;
      ctx.fillRect(-box * 0.5, -box * 0.5, box, box);

      if (kind === 2) {
        ctx.beginPath();
        ctx.moveTo(r, 0);
        for (let point = 1; point < 8; point++) {
          const angle = point * Math.PI / 4;
          const radius = point % 2 === 0 ? r : r * 0.24;
          ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        }
        ctx.closePath();
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.35;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }

      if (kind >= 3) {
        const large = kind === 4;
        ctx.beginPath();
        for (let arm = 0; arm < 6; arm++) {
          const angle = arm * Math.PI / 3;
          const ux = Math.cos(angle);
          const uy = Math.sin(angle);
          ctx.moveTo(0, 0);
          ctx.lineTo(ux * r, uy * r);

          for (let fork = 0; fork < (large ? 2 : 1); fork++) {
            const root = r * (fork === 0 ? 0.55 : 0.77);
            const tip = root + r * (fork === 0 ? 0.17 : 0.12);
            const spread = r * (fork === 0 ? 0.22 : 0.16);
            ctx.moveTo(ux * tip - uy * spread, uy * tip + ux * spread);
            ctx.lineTo(ux * root, uy * root);
            ctx.lineTo(ux * tip + uy * spread, uy * tip - ux * spread);
          }
        }
        ctx.strokeStyle = rim;
        ctx.lineWidth = large ? 2.15 : 1.85;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = large ? 1.10 : 0.90;
        ctx.stroke();
      }

      return { canvas, nominal, box, key: SPRITE_KEYS[kind] };
    });

    return snowSpriteCache;
  }

  function createParticleBucket(count, laneMin, laneMax, vw, height, sprites) {
    const particles = [];
    const laneWidth = Math.max(0.01, laneMax - laneMin);
    let start = 0;

    for (let layerIndex = 0; layerIndex < SNOW_LAYERS.length; layerIndex++) {
      const layer = SNOW_LAYERS[layerIndex];
      const end = Math.round(count * layer.cutoff);
      const crystal = layerIndex === 3;
      const rotating = layer.rock > 0;
      const span = Math.max(1, end - start);

      for (let i = start; i < end; i++) {
        const frac = Math.random();
        const large = crystal && (i - start) % 4 === 1;
        const spriteIndex = large ? 4 : layerIndex;
        const sprite = sprites[spriteIndex];
        const diameter = large ? (13 + 3.5 * frac) : snowRange(layer.diameter, frac);
        const size = diameter * sprite.box / sprite.nominal;
        const radius = size * 0.71;
        const amp1 = snowRange(layer.amp1, frac);
        const amp2 = snowRange(layer.amp2, frac);
        const spawnU = Math.random();
        const anchorU = laneMin + laneWidth * spawnU;
        const y = -radius + (height + 2 * radius) * ((i - start + Math.random()) / span);
        const angle0 = rotating ? Math.random() * SNOW_TAU : 0;

        particles.push({
          image: sprite.canvas,
          spriteKey: SPRITE_KEYS[spriteIndex],
          size,
          half: size * 0.5,
          radius,
          laneMin,
          laneWidth,
          spawnU,
          anchorU,
          offsetX: 0,
          y,
          depth: snowRange(layer.depth, frac),
          opacity: snowRange(layer.opacity, frac),
          baseVy: snowRange(layer.speed, frac),
          windFactor: snowRange(layer.wind, frac),
          centering: layer.centering,
          amp1,
          amp2,
          invFlutterAmp: 1 / (amp1 + amp2),
          freq1: snowRange(layer.freq1, Math.random()),
          freq2: snowRange(layer.freq2, Math.random()),
          phi1: Math.random() * SNOW_TAU,
          phi2: Math.random() * SNOW_TAU,
          lift: layer.lift,
          rockAmp: crystal ? layer.rock + 0.14 * frac : layer.rock,
          rockFreq: crystal ? (0.38 + 0.32 * Math.random()) : (0.48 + 0.30 * Math.random()),
          angle0,
          drift: crystal ? (0.014 + 0.010 * frac) * (Math.random() < 0.5 ? -1 : 1) : 0,
          twinkle: crystal ? 0.055 : rotating ? 0.09 : 0,
          twinkleFreq: 0.52 + 0.42 * Math.random(),
          twinklePhase: Math.random() * SNOW_TAU,
          angle: angle0,
          lastX: anchorU * vw,
          lastY: y,
          drawn: false
        });
      }

      start = end;
    }

    return particles;
  }

  function getSurfaceParticles(surface, vw, vh) {
    const compact = vw < 640;
    let entry = surfaceParticleCache.get(surface);
    if (!entry || entry.compact !== compact) {
      const sprites = snowSpriteCache || buildSnowSpriteCache();
      const notebook = surface === 'notebook';
      let center = notebook ? 50 : 62;
      let side = notebook ? 7 : 8;
      if (compact) {
        center = Math.ceil(center * 2 / 3);
        side = Math.round(side * 2 / 3);
      }
      const sideFrac = Math.min(0.06, 36 / Math.max(320, vw));
      const foreground = createParticleBucket(center, sideFrac, 1 - sideFrac, vw, vh, sprites)
        .concat(
          createParticleBucket(side, 0, sideFrac, vw, vh, sprites),
          createParticleBucket(side, 1 - sideFrac, 1, vw, vh, sprites)
        )
        .sort((a, b) => a.depth - b.depth);

      entry = { vw, vh, compact, foreground, background: [] };
      surfaceParticleCache.set(surface, entry);
      return entry;
    }

    if (vw > 0 && vh > 0 && (entry.vw !== vw || entry.vh !== vh)) {
      const sy = vh / Math.max(1, entry.vh);
      for (let i = 0; i < entry.foreground.length; i++) {
        const p = entry.foreground[i];
        p.y *= sy;
        p.lastX = p.anchorU * vw + p.offsetX;
        p.lastY = p.y;
      }
      entry.vw = vw;
      entry.vh = vh;
    }
    return entry;
  }

  function resetSurfaceParticles(surface) {
    const entry = surfaceParticleCache.get(surface);
    if (!entry) return;
    for (let i = 0; i < entry.foreground.length; i++) {
      entry.foreground[i].drawn = false;
    }
  }

  function createSnowCanvas(surface, layer) {
    const canvas = doc.createElement('canvas');
    canvas.className = 'ni-snow-field';
    markDecoration(canvas);
    canvas.dataset.niSnowSurface = surface;
    canvas.dataset.niSnowLayer = layer;
    canvas._niNeedFullClear = true;
    return canvas;
  }

  function mountSnowField(host, surface) {
    const selector = ':scope > canvas.ni-snow-field[data-ni-snow-layer="foreground"]' + DECORATION;
    const existing = host.querySelector(selector);
    if (existing) return existing;
    const canvas = createSnowCanvas(surface, 'foreground');
    host.appendChild(canvas);
    return canvas;
  }

  function syncCanvasSize(canvas, vw, vh, dpr) {
    const bw = Math.max(1, Math.round(vw * dpr));
    const bh = Math.max(1, Math.round(vh * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
      canvas._niNeedFullClear = true;
    }
    return canvas._niCtx || (canvas._niCtx = canvas.getContext('2d'));
  }

  function clearSurfaceCanvas(canvas, surface) {
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      canvas._niNeedFullClear = true;
      canvas._niLastClipSig = '';
    }
    if (surface) resetSurfaceParticles(surface);
  }

  function measureNotebookClipGeometry() {
    notebookMeasureRaf = 0;
    if (!notebookSnow || notebookSnow.page.matches('.hidden, [hidden]')) return;
    const { page, area } = notebookSnow;
    const sx = win.scrollX || 0;
    const sy = win.scrollY || 0;
    cachedDocScrollX = sx;
    cachedDocScrollY = sy;

    const areaBounds = area.getBoundingClientRect();
    const pageBounds = page.getBoundingClientRect();
    const header = page.querySelector(':scope > [data-pw-part="header"]');
    const toolbar = page.querySelector(':scope > #pwBottomStickyToolbar');
    const headerBottom = header ? header.getBoundingClientRect().bottom : pageBounds.top;
    const toolbarHeight = toolbar ? Math.ceil(toolbar.getBoundingClientRect().height) : 0;

    notebookSnow.docGeom = {
      bgLeft: areaBounds.left + sx,
      bgTop: areaBounds.top + sy,
      bgRight: areaBounds.right + sx,
      bgBottom: areaBounds.bottom + sy,
      fgLeft: pageBounds.left + sx,
      fgTop: headerBottom + sy,
      fgRight: pageBounds.right + sx,
      fgBottom: pageBounds.bottom + sy,
      toolbarHeight
    };
  }

  function scheduleNotebookClipMeasure() {
    if (!snowEnabled || notebookMeasureRaf || !notebookSnow || notebookSnow.page.matches('.hidden, [hidden]')) return;
    notebookMeasureRaf = win.requestAnimationFrame(measureNotebookClipGeometry);
  }

  function cancelNotebookClipMeasure() {
    if (notebookMeasureRaf) win.cancelAnimationFrame(notebookMeasureRaf);
    notebookMeasureRaf = 0;
  }

  function computeViewportNotebookBounds(vw, vh, foreground) {
    if (!notebookSnow || !notebookSnow.docGeom) {
      return { left: 0, top: 0, right: vw, bottom: vh, empty: true };
    }
    const g = notebookSnow.docGeom;
    const sx = cachedDocScrollX;
    const sy = cachedDocScrollY;
    const rawLeft = (foreground ? g.fgLeft : g.bgLeft) - sx;
    const rawTop = (foreground ? g.fgTop : g.bgTop) - sy;
    const rawRight = (foreground ? g.fgRight : g.bgRight) - sx;
    const rawBottom = foreground
      ? Math.min(g.fgBottom - sy, vh - g.toolbarHeight)
      : (g.bgBottom - sy);

    const left = Math.max(0, rawLeft);
    const top = Math.max(0, rawTop);
    const right = Math.min(vw, rawRight);
    const bottom = Math.min(vh, rawBottom);
    return {
      left,
      top,
      right,
      bottom,
      empty: right - left <= 1 || bottom - top <= 1
    };
  }

  function stepAndDrawParticles(canvas, particles, vw, vh, dpr, clockSec, dt, clipRect, surface) {
    const ctx = syncCanvasSize(canvas, vw, vh, dpr);
    if (!ctx) {
      snowCtxFailed = true;
      return;
    }

    const clipSig = clipRect
      ? (clipRect.empty ? 'empty' : `${Math.round(clipRect.left)},${Math.round(clipRect.top)},${Math.round(clipRect.right)},${Math.round(clipRect.bottom)}`)
      : 'viewport';
    canvas._niNeedFullClear = false;
    canvas._niLastClipSig = clipSig;

    if (vw <= 0 || vh <= 0 || (clipRect && clipRect.empty)) {
      if (!canvas._niClearedEmpty) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas._niClearedEmpty = true;
      }
      for (let i = 0; i < particles.length; i++) particles[i].drawn = false;
      return;
    }

    canvas._niClearedEmpty = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const inverseHeight = 1 / vh;
    const topBound = clipRect ? clipRect.top : 0;
    const botBound = clipRect ? clipRect.bottom : vh;
    const fadeMargin = Math.min(40, Math.max(16, (botBound - topBound) * 0.14));

    ctx.imageSmoothingEnabled = true;

    if (clipRect) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.beginPath();
      ctx.rect(clipRect.left, clipRect.top, Math.max(0, clipRect.right - clipRect.left), Math.max(0, clipRect.bottom - clipRect.top));
      ctx.clip();
    } else {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    let rotated = false;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p.image) {
        p.drawn = false;
        continue;
      }

      if (dt > 0) {
        const heightU = snowClamp01(p.y * inverseHeight);
        const sample = 4 * (0.82 * heightU + 0.18 * (1 - p.depth));
        const lower = Math.min(3, sample | 0);
        const wind = snowWindSamples[lower]
          + (snowWindSamples[lower + 1] - snowWindSamples[lower]) * (sample - lower);

        const flutter = Math.sin(clockSec * p.freq1 + p.phi1) * p.amp1
          + Math.sin(clockSec * p.freq2 + p.phi2) * p.amp2;
        const glide = flutter * p.invFlutterAmp;

        p.offsetX += (wind * p.windFactor + flutter - p.centering * p.offsetX) * dt;
        p.y += p.baseVy * (1 - p.lift * glide * glide) * dt;

        if (p.y >= vh + p.radius) {
          p.y -= vh + 2 * p.radius;
          p.spawnU += 0.61803398875;
          if (p.spawnU >= 1) p.spawnU -= 1;
          p.anchorU = p.laneMin + p.laneWidth * p.spawnU;
          p.offsetX = 0;
        }
      }

      const x = p.anchorU * vw + p.offsetX;
      p.lastX = x;
      p.lastY = p.y;

      if (x <= -p.radius || x >= vw + p.radius || p.y < -p.radius || p.y > vh + p.radius) {
        p.drawn = false;
        continue;
      }
      if (clipRect && (x < clipRect.left - p.radius || x > clipRect.right + p.radius || p.y < clipRect.top - p.radius || p.y > clipRect.bottom + p.radius)) {
        p.drawn = false;
        continue;
      }

      const edgeDistance = Math.min(p.y - topBound, botBound - p.y) + p.radius;
      let alpha = p.opacity * snowSmoothstep(edgeDistance / (fadeMargin + p.radius));
      if (alpha <= 0.008) {
        p.drawn = false;
        continue;
      }

      if (p.rockAmp === 0) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(p.image, x - p.half, p.y - p.half, p.size, p.size);
        p.drawn = true;
        continue;
      }

      alpha *= 1 - p.twinkle * (0.5 + 0.5 * Math.sin(clockSec * p.twinkleFreq + p.twinklePhase));
      const angle = p.angle0 + p.drift * clockSec
        + p.rockAmp * Math.sin(clockSec * p.rockFreq + p.phi2);
      p.angle = angle;
      const cos = Math.cos(angle) * dpr;
      const sin = Math.sin(angle) * dpr;

      ctx.globalAlpha = alpha;
      ctx.setTransform(cos, sin, -sin, cos, x * dpr, p.y * dpr);
      ctx.drawImage(p.image, -p.half, -p.half, p.size, p.size);
      rotated = true;
      p.drawn = true;
    }

    if (rotated) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    if (clipRect) ctx.restore();

    if (surface && lastSnowSurface && lastSnowSurface !== surface) {
      if (surface === 'notebook') clearSurfaceCanvas(dashboardSnowCanvas, 'dashboard');
      else clearSurfaceCanvas(notebookSnow?.canvas, 'notebook');
    }
    if (surface) lastSnowSurface = surface;
  }

  function isNotebookCurrentlyActive() {
    if (!cachedNotebookPage || !cachedNotebookPage.isConnected) {
      refreshNotebookActiveCache();
    }
    return cachedOnNotebook;
  }

  function isReducedMotionActive() {
    return Boolean(reducedMotionMql && reducedMotionMql.matches);
  }

  function paintSnowFrame(dt = 0) {
    if (!isMounted() || snowCtxFailed) return;
    const vw = cachedSnowVw;
    const vh = cachedSnowVh;
    if (!snowSpriteCache) buildSnowSpriteCache();

    const onNotebook = cachedOnNotebook;
    const surface = onNotebook ? 'notebook' : 'dashboard';
    const canvas = onNotebook ? notebookSnow?.canvas : dashboardSnowCanvas;
    if (!canvas) return;

    if (onNotebook && (!notebookSnow.docGeom)) {
      measureNotebookClipGeometry();
    }
    const fgClip = onNotebook ? computeViewportNotebookBounds(vw, vh, true) : null;
    if (onNotebook) {
      notebookSnow.lastClip = fgClip.empty
        ? 'empty'
        : [Math.round(fgClip.top), Math.round(vw - fgClip.right), Math.round(vh - fgClip.bottom), Math.round(fgClip.left)].join('px ') + 'px';
    }

    updateSnowWind(snowClockSec);
    const bucket = getSurfaceParticles(surface, vw, vh);
    stepAndDrawParticles(canvas, bucket.foreground, vw, vh, activeSnowDpr, snowClockSec, dt, fgClip, surface);
  }

  function stopSnowLoop() {
    if (snowRaf) {
      win.cancelAnimationFrame(snowRaf);
      snowRaf = 0;
    }
    snowPreviousFrameMs = -1;
  }

  function isActiveSnowSurfaceVisible() {
    if (!isMounted() || doc.hidden) return false;
    if (win._dvkhModalScrollLocked || (doc.body && doc.body.classList.contains('modal-open'))) return false;
    if (!cachedLoginScreen || !cachedLoginScreen.isConnected) {
      cachedLoginScreen = doc.getElementById('loginScreen');
    }
    if (cachedLoginScreen && !cachedLoginScreen.classList.contains('hidden')) return false;
    return true;
  }

  function clearSnowScrollResumeTimer() {
    if (snowScrollResumeTimer) {
      win.clearTimeout(snowScrollResumeTimer);
      snowScrollResumeTimer = 0;
    }
  }

  function scheduleSnowScrollResume() {
    clearSnowScrollResumeTimer();
    snowScrollResumeTimer = win.setTimeout(() => {
      snowScrollResumeTimer = 0;
      const now = win.performance && typeof win.performance.now === 'function' ? win.performance.now() : Date.now();
      if (now - lastSnowScrollAt < 125) {
        scheduleSnowScrollResume();
        return;
      }
      snowScrollPaused = false;
      syncSnowLoop();
    }, 140);
  }

  function handleSnowScrollPause() {
    cachedDocScrollX = win.scrollX || 0;
    cachedDocScrollY = win.scrollY || 0;
    if (!snowEnabled || doc.hidden) return;
    lastSnowScrollAt = win.performance && typeof win.performance.now === 'function' ? win.performance.now() : Date.now();
    if (!snowScrollPaused) {
      snowScrollPaused = true;
      stopSnowLoop();
    }
    scheduleSnowScrollResume();
  }

  // v433: Tam nghi tuyet 260ms ngay khi nguoi dung bam nut/phim de uu tien CPU cho phan hoi UI
  let snowInteractionResumeTimer = 0;
  function clearSnowInteractionResumeTimer() {
    if (snowInteractionResumeTimer) {
      win.clearTimeout(snowInteractionResumeTimer);
      snowInteractionResumeTimer = 0;
    }
  }
  function handleSnowInteractionPause() {
    if (!snowEnabled || doc.hidden) return;
    clearSnowInteractionResumeTimer();
    if (!snowScrollPaused) {
      snowScrollPaused = true;
      stopSnowLoop();
    }
    snowInteractionResumeTimer = win.setTimeout(() => {
      snowInteractionResumeTimer = 0;
      snowScrollPaused = false;
      syncSnowLoop();
    }, 260);
  }

  const SNOW_MIN_FRAME_MS = 33;
  function tickSnow(nowMs) {
    snowRaf = 0;
    if (!snowEnabled || snowScrollPaused || isReducedMotionActive() || !isActiveSnowSurfaceVisible() || snowCtxFailed) {
      snowPreviousFrameMs = -1;
      return;
    }
    const previousMs = snowPreviousFrameMs;
    if (previousMs >= 0 && (nowMs - previousMs) < SNOW_MIN_FRAME_MS) {
      snowRaf = win.requestAnimationFrame(tickSnow);
      return;
    }
    snowPreviousFrameMs = nowMs;
    const rawDt = previousMs < 0 ? 0 : (nowMs - previousMs) * 0.001;
    const dt = rawDt > 0 && rawDt <= 0.120 ? Math.min(rawDt, 1 / 30) : 0;
    snowSimulationSec += dt;
    snowClockSec = snowSimulationSec;
    paintSnowFrame(dt);
    if (snowEnabled && !snowScrollPaused && !isReducedMotionActive() && isActiveSnowSurfaceVisible() && !snowCtxFailed) {
      snowRaf = win.requestAnimationFrame(tickSnow);
    }
  }

  function syncSnowLoop() {
    if (!snowEnabled || snowScrollPaused || isReducedMotionActive() || !isActiveSnowSurfaceVisible() || snowCtxFailed) {
      stopSnowLoop();
      if (!snowEnabled) {
        clearSurfaceCanvas(dashboardSnowCanvas, 'dashboard');
        clearSurfaceCanvas(notebookSnow?.canvas, 'notebook');
      }
      return;
    }
    if (snowRaf) return;
    refreshSnowViewportCache();
    refreshNotebookActiveCache();
    buildSnowSpriteCache();
    snowPreviousFrameMs = -1;
    paintSnowFrame(0);
    snowRaf = win.requestAnimationFrame(tickSnow);
  }

  function onDocumentScroll() {
    handleSnowScrollPause();
  }

  function onViewportResize() {
    cachedDocScrollX = win.scrollX || 0;
    cachedDocScrollY = win.scrollY || 0;
    refreshSnowViewportCache();
    refreshNotebookActiveCache();
    scheduleNotebookClipMeasure();
    if (!snowRaf && snowEnabled && !isReducedMotionActive() && isMounted() && !doc.hidden) {
      paintSnowFrame(0);
    }
  }

  function onVisibilityChange() {
    if (doc.hidden) {
      stopSnowLoop();
    } else {
      cachedDocScrollX = win.scrollX || 0;
      cachedDocScrollY = win.scrollY || 0;
      refreshSnowViewportCache();
      refreshNotebookActiveCache();
      scheduleNotebookClipMeasure();
      syncSnowLoop();
    }
  }

  function bindSnowLifecycle() {
    if (snowLifecycleBound) return;
    snowLifecycleBound = true;
    cachedDocScrollX = win.scrollX || 0;
    cachedDocScrollY = win.scrollY || 0;
    if (!reducedMotionMql && typeof win.matchMedia === 'function') {
      reducedMotionMql = win.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionListener = () => syncSnowLoop();
      reducedMotionMql.addEventListener?.('change', reducedMotionListener);
    }
    win.addEventListener('scroll', onDocumentScroll, { capture: true, passive: true });
    win.addEventListener('wheel', handleSnowScrollPause, { capture: true, passive: true });
    doc.addEventListener('pointerdown', handleSnowInteractionPause, { capture: true, passive: true });
    doc.addEventListener('keydown', handleSnowInteractionPause, { capture: true, passive: true });
    win.addEventListener('resize', onViewportResize, { passive: true });
    doc.addEventListener('visibilitychange', onVisibilityChange);
    if (!snowSurfaceObserver && typeof win.MutationObserver === 'function') {
      snowSurfaceObserver = new win.MutationObserver(() => syncSnowLoop());
      if (doc.body) snowSurfaceObserver.observe(doc.body, { attributes: true, attributeFilter: ['class'] });
      const loginEl = doc.getElementById('loginScreen');
      if (loginEl) {
        cachedLoginScreen = loginEl;
        snowSurfaceObserver.observe(loginEl, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  function unbindSnowLifecycle() {
    clearSnowScrollResumeTimer();
    clearSnowInteractionResumeTimer();
    snowScrollPaused = false;
    snowSurfaceObserver?.disconnect();
    snowSurfaceObserver = null;
    cachedLoginScreen = null;
    if (!snowLifecycleBound) return;
    snowLifecycleBound = false;
    win.removeEventListener('scroll', onDocumentScroll, { capture: true });
    win.removeEventListener('wheel', handleSnowScrollPause, { capture: true });
    doc.removeEventListener('pointerdown', handleSnowInteractionPause, { capture: true });
    doc.removeEventListener('keydown', handleSnowInteractionPause, { capture: true });
    win.removeEventListener('resize', onViewportResize);
    doc.removeEventListener('visibilitychange', onVisibilityChange);
    if (reducedMotionMql && reducedMotionListener) {
      reducedMotionMql.removeEventListener?.('change', reducedMotionListener);
    }
    reducedMotionListener = null;
    reducedMotionMql = null;
  }

  function releaseNotebookSnow() {
    if (!notebookSnow) return;
    cancelNotebookClipMeasure();
    notebookSnowObserver?.disconnect();
    notebookSnowObserver = null;
    notebookSnow = null;
  }

  function mountNotebookSnow(page) {
    const area = page?.querySelector('#pwItemsScrollContainer');
    if (!area || area === notebookSnow?.area) return;
    releaseNotebookSnow();
    const canvas = mountSnowField(area, 'notebook');
    const toolbar = page?.querySelector(':scope > #pwBottomStickyToolbar');
    const header = page?.querySelector(':scope > [data-pw-part="header"]');
    notebookSnow = { page, area, canvas, docGeom: null, lastClip: '' };
    if (typeof win.ResizeObserver === 'function') {
      notebookSnowObserver = new win.ResizeObserver(scheduleNotebookClipMeasure);
      [page, area, header, toolbar].filter(Boolean).forEach(el => notebookSnowObserver.observe(el));
    }
    scheduleNotebookClipMeasure();
  }

  function getSnowStats() {
    const surface = isNotebookCurrentlyActive() ? 'notebook' : 'dashboard';
    const vw = win.innerWidth || doc.documentElement.clientWidth || 1280;
    const vh = win.innerHeight || doc.documentElement.clientHeight || 720;
    const bucket = getSurfaceParticles(surface, vw, vh);
    const fgPoints = [];
    for (let i = 0; i < bucket.foreground.length; i++) {
      const p = bucket.foreground[i];
      if (p.drawn) fgPoints.push({ x: p.lastX, y: p.lastY, angle: p.angle, size: p.size, kind: p.spriteKey });
    }
    return {
      rafActive: snowRaf !== 0,
      snowEnabled,
      surface,
      dpr: activeSnowDpr,
      fgCount: bucket.foreground.length,
      bgCount: 0,
      fgDrawnCount: fgPoints.length,
      fgClip: surface === 'notebook' ? (notebookSnow?.lastClip || '') : 'viewport',
      fgPoints
    };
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
      <path d="M2 12c8 0 11 1 18-2m20 0c7 3 10 2 18 2" fill="none" stroke="#1d64a8" opacity=".66"/>
      <use href="#ni-holly" x="20" y="4" width="20" height="13"/>
    `), title.nextSibling);
  }

  function createHorizon(className) {
    const horizon = createDecoration('ni-horizon ' + className);
    horizon.append(
      createSvg('ni-horizon-wave', '0 0 1320 120', `
        <path d="M0 92c138-20 190 2 319 11 96 7 180-3 287-6 131-4 236 12 344 6 149-7 260-37 370-17v34H0Z" fill="#c6dff3" opacity=".34"/>
        <path d="M0 99c102-15 165 0 245 10 92 11 166 8 246 5 109-5 175-13 277-7 107 6 172 13 278 2 99-12 163-29 274-19v30H0Z" fill="url(#ni-drift)"/>
        <path d="M0 107c56-9 112-8 167 1m75 5c55 6 103 7 145 5m565 0c46-2 88-7 124-13m63-8c45-8 83-8 124-5" fill="none" stroke="#83abcf" opacity=".55" stroke-width=".85"/>
      `, 'none'),
      createSvg('ni-horizon-left', '0 25 250 95', `
        <g color="#5b89af" opacity=".42">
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
        <g color="#5b89af" opacity=".42">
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
      <ellipse cx="181" cy="62" rx="150" ry="42" fill="url(#pa10-scene-halo)" opacity=".72"/>
      <ellipse cx="223" cy="73" rx="114" ry="31" fill="url(#ni-halo)" opacity=".45"/>
      <path d="M24 89c42-1 70-15 112-15 20 0 39 7 56 7 23 0 41-9 66-8 33 1 59 11 93 16-34 13-100 14-161 14-74 0-132-4-166-14Z" fill="url(#ni-drift)"/>
      <path d="M50 90c24 0 51-8 70-10m139-1c22 2 39 8 65 10" fill="none" stroke="#83abcf" stroke-width=".8"/>
      <use href="#ni-fir-far" x="65" y="44" width="24" height="38" color="#5b89af" opacity=".56"/>
      <use href="#ni-fir-near" x="84" y="28" width="43" height="68"/>
      <use href="#ni-gifts" x="224" y="48" width="82" height="47"/>
      <use href="#ni-holly" x="62" y="80" width="26" height="17"/>
      <use href="#ni-holly" x="296" y="81" width="25" height="16"/>
      <use href="#ni-red-bauble" x="213" y="77" width="17" height="20"/>
      <use href="#ni-crystal" x="61" y="32" width="10" height="10" color="#1d64a8" opacity=".7"/>
      <use href="#ni-spark" x="144" y="26" width="7" height="7" color="#b58748"/>
      <use href="#ni-spark" x="249" y="25" width="9" height="9" color="#b58748"/>
    `));
    icon.replaceWith(vignette);
    vignette.appendChild(icon);
  }

  function isThemeActive() {
    return doc.body?.dataset.interiorTheme === 'noel-advent';
  }

  function mountThematicModal() {
    const modal = doc.getElementById('novemberThematicModal');
    const defs = cachedSvgDefs || doc.getElementById('niSvgDefs');
    if (!isThemeActive() || !modal || !defs) return;

    const panel = modal.querySelector('.tet-modal-panel');
    if (!panel) return;

    function mountArt(host, className, viewBox, parts) {
      if (!host || host.querySelector(':scope > svg.' + className + DECORATION)) return;
      if (!parts.every(({ id }) => defs.querySelector('#' + id))) return;

      const svg = doc.createElementNS(SVG_NS, 'svg');
      svg.classList.add(className);
      svg.setAttribute('viewBox', viewBox);
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.style.display = 'var(--ni-modal-decoration-display, none)';
      svg.style.pointerEvents = 'none';

      for (const { id, x, y, width, height } of parts) {
        const use = doc.createElementNS(SVG_NS, 'use');
        use.setAttribute('href', '#' + id);
        use.setAttribute('x', String(x));
        use.setAttribute('y', String(y));
        use.setAttribute('width', String(width));
        use.setAttribute('height', String(height));
        svg.append(use);
      }

      markDecoration(svg);
      svg.querySelectorAll('*').forEach(markDecoration);
      host.append(svg);
    }

    const logoFrame = panel.querySelector('.tet-modal-header > :first-child > :first-child');
    const hero = panel.querySelector('.tet-modal-hero');
    const countdown = panel.querySelector('[data-tet-title]');
    const teamTitle = panel.querySelector('[data-tet-slot="modal-c2-title"]');

    mountArt(logoFrame, 'ni-modal-hat', '0 0 48 32', [
      { id: 'ni-santa-hat', x: 0, y: 0, width: 48, height: 32 }
    ]);

    mountArt(hero?.parentElement, 'ni-modal-holly', '0 0 34 22', [
      { id: 'ni-holly', x: 0, y: 0, width: 34, height: 22 }
    ]);

    const crystal = { id: 'ni-crystal', x: 0, y: 0, width: 24, height: 24 };
    mountArt(countdown?.closest('.tet-modal-card'), 'ni-modal-card-art', '0 0 24 24', [crystal]);
    mountArt(teamTitle?.closest('.tet-modal-card'), 'ni-modal-card-art', '0 0 24 24', [crystal]);

    mountArt(panel, 'ni-modal-pines', '0 0 132 48', [
      { id: 'ni-fir-far', x: 2, y: 13, width: 42, height: 35 },
      { id: 'ni-fir-near', x: 37, y: 2, width: 52, height: 46 },
      { id: 'ni-fir-far', x: 83, y: 17, width: 40, height: 31 }
    ]);
  }

  function mount() {
    if (!isThemeActive()) return;
    if (isMobileOrTabletDevice() && !mobileSnowManuallyToggled) {
      snowEnabled = false;
    }
    buildSharedDefs();
    mountThematicModal();
    syncSnowState();
    snowCtxFailed = false;
    bindSnowLifecycle();

    const dashboard = doc.getElementById('mainDashboard');
    if (dashboard) {
      dashboardSnowCanvas = mountSnowField(dashboard, 'dashboard');
    }

    const mainHeader = doc.getElementById('mainAppHeader');
    const dropdown = mainHeader?.querySelector(':scope > div > #headerActionsDropdownWrapper');
    mountAtmosphereControls(dropdown?.parentElement, dropdown?.nextSibling);
    mountHeader(
      mainHeader,
      doc.querySelector('#headerUserProfileButton > span[aria-hidden="true"]'),
      'header'
    );

    const notebook = doc.getElementById('personalWorkspacePageView');
    const notebookHeader = notebook?.querySelector('[data-pw-part="header"]');
    mountAtmosphereControls(notebookHeader?.querySelector(':scope > [data-pw-part="header-actions"]'));
    mountHeader(
      notebookHeader,
      notebookHeader?.querySelector('.fa-book-bookmark')?.parentElement,
      'notebook'
    );

    if (!audioUnsubscribe && win.NoelAudioController && typeof win.NoelAudioController.subscribe === 'function') {
      audioUnsubscribe = win.NoelAudioController.subscribe(syncMusicControls);
    } else {
      syncMusicControls();
    }

    const workspace = doc.getElementById('mainWorkspaceView');
    mountDashboardSnowRidges(workspace);
    mountNotebookSnowRidges();
    refreshTitleMarks();
    mountOverviewMark();
    addDecoration(workspace, 'ni-horizon', () => createHorizon('ni-horizon--dashboard'));
    mountNotebookHorizon(notebook);
    mountNotebookSnow(notebook);
    refreshSnowViewportCache();
    refreshNotebookActiveCache();
    syncSnowLoop();

    refreshEmptyState();
    if (!contentObserver && typeof win.MutationObserver === 'function') {
      const isSelfDecorationNode = (node) => {
        if (!node || node.nodeType !== 1) return false;
        return node.getAttribute('data-ni-el') === '1' || Boolean(node.closest?.('[data-ni-el="1"]'));
      };
      const scheduleMutationSync = () => {
        if (contentMutationRaf || !isMounted()) return;
        contentMutationRaf = win.requestAnimationFrame(() => {
          contentMutationRaf = 0;
          if (!isMounted()) return;
          refreshNotebookActiveCache();
          if (cachedOnNotebook) {
            mountNotebookSnowRidges();
            scheduleNotebookClipMeasure();
            refreshEmptyState();
          }
          refreshTitleMarks();
          syncSnowLoop();
        });
      };
      contentObserver = new win.MutationObserver((mutations) => {
        if (!isMounted()) return;
        const meaningful = mutations.some(m => {
          if (m.type === 'attributes') return true;
          for (const n of m.addedNodes) {
            if (!isSelfDecorationNode(n)) return true;
          }
          for (const n of m.removedNodes) {
            if (!isSelfDecorationNode(n)) return true;
          }
          return false;
        });
        if (meaningful) scheduleMutationSync();
      });
      const pwList = doc.getElementById('pwItemsList');
      const summaryGrid = doc.getElementById('pwSummaryCardGrid');
      const competitionTitle = doc.getElementById('competitionCardTitle');
      [pwList, summaryGrid, competitionTitle].forEach(el => {
        if (el) contentObserver.observe(el, { childList: true });
      });
      if (notebook) contentObserver.observe(notebook, { attributes: true, attributeFilter: ['class', 'hidden'] });
    }
  }

  function unmount() {
    if (contentMutationRaf) {
      win.cancelAnimationFrame(contentMutationRaf);
      contentMutationRaf = 0;
    }
    contentObserver?.disconnect();
    contentObserver = null;
    if (audioUnsubscribe) {
      try { audioUnsubscribe(); } catch (e) { }
      audioUnsubscribe = null;
    }
    stopSnowLoop();
    unbindSnowLifecycle();
    clearSurfaceCanvas(dashboardSnowCanvas, 'dashboard');
    clearSurfaceCanvas(notebookSnow?.canvas, 'notebook');
    dashboardSnowCanvas = null;
    lastSnowSurface = '';
    cachedNotebookPage = null;
    cachedOnNotebook = false;
    cachedSvgDefs = null;
    releaseNotebookSnow();
    footerObserver?.disconnect();
    footerObserver = null;
    headerSceneRafs.forEach(rafId => win.cancelAnimationFrame(rafId));
    headerSceneRafs.clear();
    headerSceneObservers.forEach((observer, header) => {
      observer.disconnect();
      header.style.removeProperty('--ni-scene-left');
      header.style.removeProperty('--ni-strip-scale');
      header.style.removeProperty('--ni-fit-center');
      header.style.removeProperty('--ni-fit-scale');
      header.style.removeProperty('--ni-glow-x');
    });
    headerSceneObservers.clear();
    [doc.documentElement, doc.body].forEach(root => {
      root?.removeAttribute(SNOW_ATTRIBUTE);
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
    if (!isThemeActive()) return false;
    if (cachedSvgDefs && cachedSvgDefs.isConnected) return true;
    cachedSvgDefs = doc.getElementById('niSvgDefs');
    return Boolean(cachedSvgDefs);
  }

  win.NoelInteriorTheme = {
    mount,
    unmount,
    isMounted,
    mountThematicModal,
    refreshEmptyState,
    setSnowEnabled,
    isSnowEnabled,
    toggleMusic,
    isMusicPlaying,
    applyMobileEntryStaticMode,
    resetMobileEntryStaticState,
    isMobileOrTabletDevice,
    syncSnowLoop,
    getSnowStats
  };
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
