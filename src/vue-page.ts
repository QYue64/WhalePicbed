export function renderVuePage(): string {
  return String.raw`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>脑鲸图床</title>
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <style>
    :root {
      color-scheme: light;
      --canvas: #f4f7fb;
      --surface: #ffffff;
      --surface-2: #f8fafc;
      --surface-3: #eef3fa;
      --ink: #172033;
      --muted: #687386;
      --soft: #9aa6b8;
      --line: #e3e8f0;
      --line-2: #d3dbe8;
      --primary: #2563eb;
      --primary-2: #1d4ed8;
      --primary-soft: #eaf1ff;
      --green: #0f9f78;
      --green-soft: #e7f8f2;
      --amber: #d97706;
      --amber-soft: #fff4df;
      --red: #dc2626;
      --red-soft: #fff0f0;
      --shadow: 0 22px 60px rgba(31, 45, 61, .10);
      --shadow-soft: 0 12px 28px rgba(31, 45, 61, .08);
      --shadow-pop: 0 28px 80px rgba(15, 23, 42, .22);
    }

    * {
      box-sizing: border-box;
    }

    [v-cloak] {
      display: none !important;
    }

    body {
      margin: 0;
      min-height: 100vh;
      overflow-x: hidden;
      background:
        radial-gradient(circle at top left, rgba(37, 99, 235, .10), transparent 34vw),
        linear-gradient(135deg, #f8fbff 0%, var(--canvas) 52%, #eef6f4 100%);
      color: var(--ink);
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    h1, h2, h3, p {
      margin: 0;
    }

    button, input, select, .file-button {
      font: inherit;
    }

    button, .file-button {
      min-height: 40px;
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 0 16px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #fff;
      background: var(--primary);
      box-shadow: 0 10px 22px rgba(37, 99, 235, .18);
      cursor: pointer;
      white-space: nowrap;
      transition: transform .16s ease, box-shadow .16s ease, background .16s ease, border-color .16s ease;
    }

    button:hover, .file-button:hover {
      background: var(--primary-2);
      box-shadow: 0 14px 26px rgba(37, 99, 235, .24);
      transform: translateY(-1px);
    }

    button:disabled, .file-button.disabled {
      cursor: not-allowed;
      opacity: .52;
      transform: none;
      box-shadow: none;
      pointer-events: none;
    }

    input, select {
      width: 100%;
      min-height: 36px;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 7px 11px;
      color: var(--ink);
      background: #fff;
      outline: none;
      transition: border-color .16s ease, box-shadow .16s ease;
    }

    input:focus, select:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px var(--primary-soft);
    }

    label {
      color: var(--muted);
      font-size: 12px;
      font-weight: 760;
    }

    code {
      border: 1px solid var(--line);
      border-radius: 7px;
      padding: 1px 5px;
      color: #1d4ed8;
      background: #f8fbff;
      font-size: .92em;
    }

    .ghost {
      color: var(--ink);
      border-color: var(--line);
      background: #fff;
      box-shadow: none;
    }

    .ghost:hover {
      border-color: var(--line-2);
      background: var(--surface-2);
      box-shadow: var(--shadow-soft);
    }

    .danger {
      color: var(--red);
      border-color: #ffd1d1;
      background: var(--red-soft);
      box-shadow: none;
    }

    .danger:hover {
      color: #fff;
      border-color: var(--red);
      background: var(--red);
    }

    .small {
      min-height: 32px;
      padding: 0 11px;
      font-size: 12px;
    }

    .full {
      width: 100%;
    }

    .shell {
      width: min(1600px, calc(100vw - 32px));
      min-height: 100vh;
      margin: 0 auto;
      padding: 18px 0;
      display: grid;
      gap: 18px;
      align-content: start;
    }

    .navbar {
      position: relative;
      z-index: 40;
      border: 1px solid rgba(226, 232, 240, .86);
      border-radius: 24px;
      padding: 12px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 14px;
      align-items: center;
      background: rgba(255, 255, 255, .88);
      box-shadow: var(--shadow);
      backdrop-filter: blur(18px);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .mark {
      width: 46px;
      height: 46px;
      border-radius: 16px;
      display: block;
      box-shadow: 0 16px 30px rgba(37, 99, 235, .28);
      flex: 0 0 auto;
    }

    .brand-text {
      min-width: 0;
      overflow: hidden;
    }

    h1 {
      font-size: 20px;
      line-height: 1.15;
      letter-spacing: 0;
    }

    .tagline {
      margin-top: 5px;
      color: var(--muted);
      font-size: 12px;
      line-height: 1.4;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .nav-actions {
      position: relative;
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .identity {
      min-height: 38px;
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 0 12px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--muted);
      background: #fff;
      font-size: 13px;
      font-weight: 760;
    }

    .status-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--soft);
    }

    .status-dot.online {
      background: var(--green);
      box-shadow: 0 0 0 4px var(--green-soft);
    }

    .menu-popover,
    .mobile-action-menu {
      position: absolute;
      right: 0;
      top: calc(100% + 10px);
      z-index: 140;
      width: min(310px, calc(100vw - 32px));
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 10px;
      display: grid;
      gap: 8px;
      background: rgba(255, 255, 255, .98);
      box-shadow: var(--shadow-pop);
    }

    .menu-popover button,
    .mobile-action-menu button {
      width: 100%;
      justify-content: flex-start;
      border-radius: 14px;
      box-shadow: none;
    }

    .status-line {
      min-height: 34px;
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 7px 12px;
      display: inline-flex;
      width: 100%;
      align-items: center;
      color: var(--muted);
      background: #fff;
      font-size: 13px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .menu-section-label {
      padding: 4px 4px 0;
      color: var(--soft);
      font-size: 11px;
      font-weight: 820;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .usage-meter {
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 12px;
      display: grid;
      gap: 9px;
      background: var(--surface-2);
    }

    .usage-meter-head {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      color: var(--muted);
      font-size: 12px;
      font-weight: 800;
    }

    .usage-meter-track {
      height: 8px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--line);
    }

    .usage-meter-fill {
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, var(--green), var(--primary));
      transition: width .2s ease;
    }

    .stat-card {
      min-width: 0;
      min-height: 94px;
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 12px;
      display: grid;
      align-content: space-between;
      gap: 12px;
      background: var(--surface);
      box-shadow: var(--shadow-soft);
    }

    .stat-label {
      color: var(--muted);
      font-size: 12px;
      font-weight: 780;
    }

    .stat-value {
      color: var(--ink);
      font-size: 22px;
      line-height: 1;
      font-weight: 880;
      white-space: nowrap;
    }

    .stat-note {
      color: var(--soft);
      font-size: 12px;
      line-height: 1.4;
    }

    .panel {
      border: 1px solid var(--line);
      border-radius: 24px;
      background: rgba(255, 255, 255, .92);
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .library {
      position: relative;
      min-width: 0;
    }

    .library-head {
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      border-bottom: 1px solid var(--line);
      background: linear-gradient(180deg, rgba(255, 255, 255, .96), rgba(248, 250, 252, .88));
    }

    .library-title {
      min-width: 0;
      display: grid;
      gap: 5px;
    }

    .library-title h2 {
      font-size: 20px;
      line-height: 1.15;
      letter-spacing: 0;
    }

    .library-title p {
      color: var(--muted);
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .filter-summary {
      max-width: 520px;
      color: var(--primary);
      font-size: 12px;
      font-weight: 740;
    }

    .library-filters {
      min-width: 0;
      flex: 1 1 auto;
      max-width: 620px;
      display: grid;
      grid-template-columns: 120px 150px 140px auto;
      gap: 8px;
      align-items: end;
      justify-content: end;
      margin-left: auto;
    }

    .filter-field {
      min-width: 0;
      display: grid;
      gap: 4px;
    }

    .filter-field label {
      padding-left: 4px;
      font-size: 11px;
    }

    .library-filters select {
      height: 32px;
      min-height: 32px;
      border-radius: 12px;
      padding-top: 5px;
      padding-bottom: 5px;
      font-size: 13px;
      font-weight: 650;
    }

    .filter-actions {
      display: flex;
      gap: 7px;
      align-items: center;
      justify-content: flex-end;
      align-self: end;
    }

    .mobile-more-button {
      display: none;
      min-width: 42px;
      padding: 0 12px;
      font-size: 18px;
      letter-spacing: 1px;
    }

    .pull-refresh {
      position: fixed;
      left: 50%;
      top: 14px;
      z-index: 180;
      min-height: 36px;
      border: 1px solid rgba(226, 232, 240, .94);
      border-radius: 999px;
      padding: 0 14px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--muted);
      background: rgba(255, 255, 255, .96);
      box-shadow: var(--shadow-pop);
      font-size: 12px;
      font-weight: 820;
      opacity: 0;
      pointer-events: none;
      transform: translate(-50%, -14px);
      transition: opacity .16s ease, transform .16s ease;
      backdrop-filter: blur(14px);
    }

    .pull-refresh.visible {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    .pull-refresh-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 0 0 4px var(--primary-soft);
    }

    .batch-bar {
      min-height: 58px;
      padding: 10px 18px;
      border-bottom: 1px solid var(--line);
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      color: var(--muted);
      background: var(--amber-soft);
      font-size: 13px;
      font-weight: 760;
    }

    .batch-actions,
    .pager-actions {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
    }

    .gallery {
      min-height: 320px;
      padding: 18px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(238px, 1fr));
      gap: 1px;
      background: transparent;
    }

    .gallery-loading {
      min-height: 320px;
      padding: 18px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(238px, 1fr));
      gap: 1px;
    }

    .skeleton-card {
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background:
        linear-gradient(90deg, transparent, rgba(255, 255, 255, .75), transparent),
        linear-gradient(135deg, #e8eef7, #f8fafc);
      background-size: 180px 100%, 100% 100%;
      background-repeat: no-repeat;
      animation: skeleton-wave 1.15s ease-in-out infinite;
    }

    @keyframes skeleton-wave {
      0% {
        background-position: -180px 0, 0 0;
      }
      100% {
        background-position: calc(100% + 180px) 0, 0 0;
      }
    }

    .gallery.ratio-original {
      position: relative;
      display: block;
      min-height: 0;
    }

    .image-card {
      min-width: 0;
      aspect-ratio: 16 / 9;
      border: 0;
      border-radius: 0;
      background: transparent;
      overflow: hidden;
      display: grid;
      grid-template: 1fr / 1fr;
      box-shadow: none;
    }

    .gallery.ratio-portrait .image-card {
      aspect-ratio: 9 / 16;
    }

    .gallery.ratio-original .image-card {
      position: absolute;
      width: var(--masonry-width, 360px);
      height: var(--masonry-height, 203px);
      aspect-ratio: auto;
      transform: translate(var(--masonry-x, 0), var(--masonry-y, 0));
    }

    .image-card.selected {
      box-shadow: 0 0 0 4px var(--primary-soft);
    }

    .thumb-wrap {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 0;
      background: transparent;
    }

    .thumb-link {
      width: 100%;
      height: 100%;
      border: 0;
      border-radius: 0;
      padding: 0;
      display: block;
      background: transparent;
      color: inherit;
      text-decoration: none;
      box-shadow: none;
      transform: none;
      cursor: zoom-in;
    }

    .thumb-link:hover {
      background: transparent;
      box-shadow: none;
      transform: none;
    }

    .selection-mode .thumb-link {
      cursor: pointer;
    }

    .thumb {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .thumb-placeholder {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      padding: 18px;
      color: #526173;
      font-size: 13px;
      font-weight: 760;
      text-align: center;
      background: linear-gradient(135deg, #e9eef6, #f8fafc);
    }

    .thumb-placeholder.loading {
      color: var(--primary);
    }

    .type {
      position: absolute;
      left: 12px;
      top: 12px;
      min-height: 26px;
      border-radius: 999px;
      padding: 0 10px;
      display: inline-flex;
      align-items: center;
      color: #0f172a;
      background: rgba(255, 255, 255, .88);
      font-size: 11px;
      font-weight: 860;
      backdrop-filter: blur(10px);
    }

    .select-check {
      position: absolute;
      right: 12px;
      top: 12px;
      min-height: 32px;
      border: 1px solid rgba(226, 232, 240, .9);
      border-radius: 999px;
      padding: 0 10px;
      display: inline-flex;
      gap: 8px;
      align-items: center;
      color: var(--ink);
      background: rgba(255, 255, 255, .9);
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      backdrop-filter: blur(10px);
    }

    input[type="checkbox"] {
      width: 18px;
      height: 18px;
      min-height: 0;
      margin: 0;
      padding: 0;
      accent-color: var(--primary);
    }

    .empty {
      margin: 18px;
      border: 1px dashed var(--line-2);
      border-radius: 20px;
      padding: 58px 20px;
      color: var(--muted);
      text-align: center;
      background: #fff;
    }

    .empty strong {
      display: block;
      margin-bottom: 8px;
      color: var(--ink);
      font-size: 16px;
    }

    .load-more-hint {
      padding: 0 18px 18px;
      color: var(--muted);
      font-size: 12px;
      font-weight: 760;
      text-align: center;
    }

    .pager {
      padding: 14px 18px;
      border-top: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: var(--muted);
      background: var(--surface);
      font-size: 13px;
    }

    .page-size {
      width: auto;
      min-width: 142px;
      min-height: 36px;
      padding: 5px 32px 5px 12px;
      color: var(--muted);
      background: #fff;
      font-size: 12px;
      font-weight: 760;
    }

    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 200;
      padding: 22px;
      display: grid;
      place-items: center;
      background: rgba(15, 23, 42, .42);
      backdrop-filter: blur(10px);
    }

    .modal {
      width: min(720px, 100%);
      max-height: min(86vh, 820px);
      overflow: hidden;
      border: 1px solid rgba(226, 232, 240, .9);
      border-radius: 24px;
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      background: rgba(255, 255, 255, .98);
      box-shadow: 0 30px 90px rgba(15, 23, 42, .30);
    }

    .modal-token,
    .modal-tools {
      width: min(1120px, 100%);
    }

    .preview-backdrop {
      position: fixed;
      inset: 0;
      z-index: 240;
      padding: 18px;
      display: grid;
      place-items: center;
      overflow: hidden;
      background: rgba(5, 10, 20, .86);
      backdrop-filter: blur(14px);
    }

    .preview-stage {
      position: relative;
      width: min(calc(100vw - 36px), 1500px);
      height: min(calc(100dvh - 96px), 920px);
      display: grid;
      place-items: center;
      overflow: hidden;
    }

    .preview-image {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      object-fit: contain;
      cursor: zoom-out;
      filter: drop-shadow(0 24px 46px rgba(0, 0, 0, .34));
    }

    .preview-meta {
      position: fixed;
      left: 18px;
      right: 18px;
      bottom: 16px;
      display: flex;
      justify-content: center;
      pointer-events: none;
    }

    .preview-meta-inner {
      max-width: min(720px, calc(100vw - 36px));
      border: 1px solid rgba(255, 255, 255, .18);
      border-radius: 999px;
      padding: 8px 13px;
      color: rgba(255, 255, 255, .88);
      background: rgba(15, 23, 42, .64);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 12px;
      font-weight: 760;
      backdrop-filter: blur(16px);
    }

    .modal-head {
      padding: 16px 18px;
      border-bottom: 1px solid var(--line);
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
    }

    .modal-subtitle {
      margin-top: 4px;
      color: var(--muted);
      font-size: 12px;
      line-height: 1.45;
    }

    .modal-title {
      font-size: 18px;
      line-height: 1.2;
    }

    .modal-body {
      min-height: 0;
      padding: 18px;
      overflow: auto;
    }

    .upload-box {
      border: 1px dashed var(--line-2);
      border-radius: 18px;
      padding: 16px;
      display: grid;
      gap: 13px;
      background: var(--surface-2);
    }

    .upload-box.has-files {
      border-style: solid;
      background: #fff;
    }

    .upload-box.dragging {
      border-color: var(--primary);
      background: var(--primary-soft);
    }

    .upload-title {
      font-size: 15px;
      font-weight: 840;
    }

    .upload-note {
      margin-top: 5px;
      color: var(--muted);
      font-size: 12px;
      line-height: 1.5;
    }

    .upload-list {
      display: grid;
      gap: 10px;
    }

    .upload-item {
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 10px;
      display: grid;
      gap: 8px;
      background: #fff;
    }

    .upload-item-head {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 10px;
      align-items: start;
    }

    .upload-file-name,
    .token-name,
    .upload-result-link {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .upload-file-name {
      color: var(--ink);
      font-size: 13px;
      font-weight: 780;
    }

    .upload-file-meta,
    .upload-file-status,
    .token-meta {
      color: var(--muted);
      font-size: 12px;
      line-height: 1.45;
    }

    .upload-file-status.success {
      color: var(--green);
    }

    .upload-file-status.error {
      color: var(--red);
    }

    .upload-progress {
      height: 8px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--line);
    }

    .upload-progress-bar {
      height: 100%;
      border-radius: inherit;
      background: var(--primary);
      transition: width .18s ease, background .18s ease;
    }

    .upload-item.success .upload-progress-bar {
      background: var(--green);
    }

    .upload-item.error .upload-progress-bar {
      background: var(--red);
    }

    .upload-result-link {
      color: var(--primary);
      font-size: 12px;
      line-height: 1.45;
    }

    .split-actions {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto auto;
      gap: 10px;
      align-items: center;
    }

    .file-button {
      position: relative;
      width: 100%;
      min-height: 42px;
      overflow: hidden;
      font-size: 14px;
      font-weight: 760;
    }

    .photo-input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      min-height: 0;
      overflow: hidden;
      border: 0;
      padding: 0;
      opacity: 0;
      cursor: pointer;
      font-size: 120px;
    }

    .token-layout {
      display: grid;
      grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
      gap: 14px;
      align-items: start;
    }

    .doc-panel {
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 14px;
      display: grid;
      gap: 12px;
      background: var(--surface-2);
    }

    .doc-title {
      font-size: 15px;
      line-height: 1.25;
    }

    .doc-copy {
      color: var(--muted);
      font-size: 13px;
      line-height: 1.7;
    }

    .field {
      display: grid;
      gap: 6px;
    }

    .secret-box {
      border: 1px solid #bfdbfe;
      border-radius: 16px;
      padding: 12px;
      display: grid;
      gap: 10px;
      background: #eff6ff;
    }

    .secret-value {
      overflow-wrap: anywhere;
      color: #1e3a8a;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      font-size: 12px;
      line-height: 1.55;
    }

    .token-list {
      display: grid;
      gap: 10px;
    }

    .token-item {
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 10px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 10px;
      align-items: center;
      background: #fff;
    }

    .token-actions {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .token-name {
      color: var(--ink);
      font-size: 13px;
      font-weight: 780;
    }

    .code-block {
      overflow: auto;
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 12px;
      color: #172033;
      background: #fff;
      font-size: 12px;
      line-height: 1.6;
    }

    .tools-panel {
      display: grid;
      gap: 12px;
    }

    .toast {
      position: fixed;
      left: 50%;
      bottom: 22px;
      z-index: 260;
      max-width: min(520px, calc(100vw - 32px));
      border: 1px solid rgba(226, 232, 240, .95);
      border-radius: 999px;
      padding: 10px 15px;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      color: var(--ink);
      background: rgba(255, 255, 255, .96);
      box-shadow: var(--shadow-pop);
      font-size: 13px;
      font-weight: 780;
      transform: translateX(-50%);
      backdrop-filter: blur(14px);
    }

    .toast::before {
      content: "";
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 0 0 4px var(--primary-soft);
      flex: 0 0 auto;
    }

    .toast.success::before {
      background: var(--green);
      box-shadow: 0 0 0 4px var(--green-soft);
    }

    .toast.error::before {
      background: var(--red);
      box-shadow: 0 0 0 4px var(--red-soft);
    }

    .back-to-top {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 120;
      min-width: 42px;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      padding: 0;
      color: #334155;
      border: 1px solid rgba(226, 232, 240, .86);
      background: rgba(255, 255, 255, .78);
      box-shadow: 0 14px 34px rgba(15, 23, 42, .14);
      font-size: 18px;
      font-weight: 820;
      line-height: 1;
      backdrop-filter: blur(16px);
      transition: transform .18s ease, color .18s ease, background .18s ease, box-shadow .18s ease;
    }

    .back-to-top:hover {
      color: #fff;
      border-color: rgba(15, 23, 42, .86);
      background: rgba(15, 23, 42, .88);
      box-shadow: 0 18px 42px rgba(15, 23, 42, .22);
      transform: translateY(-2px);
    }

    .tools-panel .library-filters {
      max-width: none;
      margin-left: 0;
      grid-template-columns: 1fr;
    }

    @media (max-width: 900px) {
      .library-head {
        align-items: start;
      }

      .library-filters {
        display: none;
      }

      .mobile-more-button {
        display: inline-flex;
      }

      .token-layout {
        grid-template-columns: 1fr;
      }

      .identity.desktop-only {
        display: none;
      }
    }

    @media (max-width: 640px) {
      .shell {
        width: calc(100vw - 8px);
        padding: 6px 0;
        gap: 8px;
      }

      .navbar {
        border-radius: 18px;
        padding: 9px;
      }

      .mark {
        width: 40px;
        height: 40px;
        border-radius: 14px;
      }

      h1 {
        font-size: 18px;
      }

      .tagline {
        display: none;
      }

      .panel {
        border-radius: 18px;
      }

      .library-head {
        padding: 11px 10px;
      }

      .library-title h2 {
        font-size: 18px;
      }

      .gallery {
        padding: 4px;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1px;
      }

      .gallery-loading {
        padding: 4px;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .gallery.ratio-original .image-card {
        width: var(--masonry-width, calc((100vw - 11px) / 2));
      }

      .type {
        left: 7px;
        top: 7px;
        min-height: 22px;
        padding: 0 8px;
        font-size: 10px;
      }

      .select-check {
        right: 7px;
        top: 7px;
      }

      .batch-bar,
      .pager {
        padding: 10px;
        align-items: stretch;
        flex-direction: column;
      }

      .pager-actions {
        justify-content: space-between;
      }

      .page-size {
        width: 100%;
      }

      .modal-backdrop {
        padding: 8px;
      }

      .modal {
        max-height: 92vh;
        border-radius: 20px;
      }

      .modal-body {
        padding: 12px;
      }

      .toast {
        bottom: 12px;
        border-radius: 16px;
        align-items: flex-start;
        white-space: normal;
      }

      .back-to-top {
        right: 12px;
        bottom: 12px;
        width: 40px;
        height: 40px;
        min-width: 40px;
        font-size: 17px;
      }

      .pull-refresh {
        top: 8px;
      }

      .preview-backdrop {
        padding: 6px;
      }

      .preview-stage {
        width: calc(100vw - 12px);
        height: calc(100dvh - 84px);
      }

      .preview-image {
        filter: none;
      }

      .split-actions {
        grid-template-columns: 1fr;
      }

      .token-item {
        grid-template-columns: 1fr;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <main id="app" class="shell" v-cloak>
    <div class="pull-refresh" :class="{ visible: pullRefreshVisible }" :style="pullRefreshStyle">
      <span class="pull-refresh-dot"></span>
      <span>{{ pullRefreshText }}</span>
    </div>

    <header class="navbar">
      <div class="brand">
        <img class="mark" src="/logo.svg" alt="脑鲸图床" width="46" height="46" />
        <div class="brand-text">
          <h1>脑鲸图床</h1>
          <p class="tagline">图片资产管理系统</p>
        </div>
      </div>

      <div class="nav-actions" @click.stop>
        <div class="identity desktop-only"><span class="status-dot" :class="{ online: authenticated }"></span><span>{{ currentUserLabel }}</span></div>
        <button class="ghost" type="button" :aria-expanded="String(menuOpen)" @click="menuOpen = !menuOpen">菜单</button>
        <div v-if="menuOpen" class="menu-popover">
          <div class="identity"><span class="status-dot" :class="{ online: authenticated }"></span><span>{{ currentUserLabel }}</span></div>
          <div class="status-line">{{ status }}</div>
          <button class="ghost" type="button" :aria-expanded="String(statsOpen)" @click="statsOpen = !statsOpen">概览</button>
          <div v-if="statsOpen" class="stats-grid" aria-label="概览">
            <div class="usage-meter" style="grid-column: 1 / -1;">
              <div class="usage-meter-head">
                <span>R2 容量</span>
                <span>{{ storagePercent }}%</span>
              </div>
              <div class="usage-meter-track">
                <div class="usage-meter-fill" :style="{ width: storagePercent + '%' }"></div>
              </div>
              <span class="stat-note">已用 {{ formatBytes(stats.usedBytes || 0) }} / {{ formatBytes(stats.totalBytes || 0) }}</span>
            </div>
            <article class="stat-card">
              <span class="stat-label">剩余容量</span>
              <strong class="stat-value">{{ formatBytes(stats.remainingBytes || 0) }}</strong>
              <span class="stat-note">按已入库图片计算</span>
            </article>
            <article class="stat-card">
              <span class="stat-label">请求次数</span>
              <strong class="stat-value">{{ formatCompactNumber(stats.requestCount || 0) }}</strong>
              <span class="stat-note">站内图片访问量</span>
            </article>
          </div>
          <div class="menu-section-label">操作</div>
          <button v-if="!authenticated" type="button" @click="redirectToLogin">登录</button>
          <button v-if="authenticated" type="button" @click="openUploadModal">上传图片</button>
          <button v-if="authenticated" class="ghost" type="button" @click="openTokenModal">应用令牌</button>
          <button v-if="authenticated" class="ghost" type="button" @click="logout">退出</button>
        </div>
      </div>
    </header>

    <section class="panel library">
      <div class="library-head">
        <div class="library-title">
          <h2>图库</h2>
          <p>{{ librarySummary }}</p>
          <p v-if="hasActiveFilters" class="filter-summary">{{ activeFilterText }}</p>
        </div>

        <div class="library-filters">
          <div class="filter-field">
            <label for="ratioModeSelect">展示比例</label>
            <select id="ratioModeSelect" v-model="ratioMode" @change="changeRatioMode">
              <option value="landscape">16:9</option>
              <option value="portrait">9:16</option>
              <option value="original">原比例</option>
              <option value="masonry">原比例瀑布流</option>
            </select>
          </div>
          <div class="filter-field">
            <label for="dimensionFilter">真实尺寸</label>
            <select id="dimensionFilter" v-model="dimensionFilter" @change="reloadFromFirstPage">
              <option value="all">全部尺寸</option>
              <option v-for="dimension in dimensionOptions" :key="dimension.value" :value="dimension.value">{{ dimensionLabel(dimension) }}</option>
            </select>
          </div>
          <div class="filter-field">
            <label for="fileSizeFilter">文件大小</label>
            <select id="fileSizeFilter" v-model="fileSizeFilter" @change="changeLocalFilter">
              <option value="all">全部大小</option>
              <option value="small">小于 1MB</option>
              <option value="medium">1MB - 10MB</option>
              <option value="large">大于 10MB</option>
            </select>
          </div>
          <div class="filter-actions">
            <button v-if="authenticated" class="ghost small" type="button" :disabled="selectionMode" @click="enterSelectionMode">{{ selectionMode ? "选择中" : "批量删除" }}</button>
          </div>
        </div>

        <div class="nav-actions" @click.stop>
          <button class="mobile-more-button" type="button" :aria-expanded="String(mobileActionOpen)" @click="mobileActionOpen = !mobileActionOpen">...</button>
          <div v-if="mobileActionOpen" class="mobile-action-menu">
            <button class="ghost" type="button" @click="openToolsModal">筛选</button>
            <button v-if="authenticated" class="ghost" type="button" @click="openUploadModal">上传图片</button>
            <button v-if="authenticated" class="ghost" type="button" @click="openTokenModal">应用令牌</button>
            <button v-if="authenticated" class="ghost" type="button" :disabled="selectionMode" @click="enterSelectionMode">批量删除</button>
          </div>
        </div>
      </div>

      <div v-if="authenticated && selectionMode" class="batch-bar">
        <span>已选择 {{ selectedCount }} 张</span>
        <div class="batch-actions">
          <button class="ghost small" type="button" @click="selectCurrentPage">选择本页</button>
          <button class="ghost small" type="button" @click="clearSelection">取消选择</button>
          <button class="danger small" type="button" :disabled="selectedCount === 0 || deleting" @click="deleteSelectedImages">删除已选</button>
          <button class="ghost small" type="button" @click="exitSelectionMode">退出</button>
        </div>
      </div>

      <div v-if="loading" class="gallery-loading" aria-label="图片加载中">
        <div v-for="index in skeletonCount" :key="index" class="skeleton-card"></div>
      </div>

      <div v-else ref="gallery" class="gallery" :class="galleryClasses" :style="galleryStyle">
        <article v-for="image in filteredImages" :key="image.id" class="image-card" :class="{ selected: isSelected(image.id) }" :style="imageCardStyle(image)">
          <div class="thumb-wrap">
            <button class="thumb-link" type="button" @click.stop="handleImageClick(image)">
              <div v-if="image.previewMode === 'generating'" class="thumb-placeholder loading">正在生成缩略图</div>
              <div v-else-if="image.previewMode === 'failed'" class="thumb-placeholder">图片加载失败</div>
              <img v-else class="thumb" :src="previewSrc(image)" :alt="image.fileName" loading="lazy" decoding="async" @error="handlePreviewError(image)" @load="handlePreviewLoad(image)" />
              <span class="type">{{ typeLabel(image) }}</span>
            </button>
            <label v-if="selectionMode && authenticated" class="select-check" @click.stop>
              <input type="checkbox" :checked="isSelected(image.id)" @change="toggleSelected(image.id, $event)" />
              <span>选择</span>
            </label>
          </div>
        </article>
      </div>

      <div v-if="!filteredImages.length && !loading" class="empty"><strong>{{ emptyTitle }}</strong>{{ emptyCopy }}</div>
      <div v-if="usesInfiniteMasonry && loadingMore" class="load-more-hint">正在加载更多图片...</div>

      <div v-if="!usesInfiniteMasonry" class="pager">
        <span>{{ pageInfo }}</span>
        <div class="pager-actions">
          <select class="page-size" v-model="pageSizeMode" aria-label="每页图片数量" @change="changePageSize">
            <option v-for="option in pageSizeOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
          <button v-if="page > 1" class="ghost small" type="button" @click="goFirstPage">首页</button>
          <button v-if="page > 1" class="ghost small" type="button" @click="goPrevPage">上一页</button>
          <button v-if="page < totalPages" class="ghost small" type="button" @click="goNextPage">下一页</button>
          <button v-if="page < totalPages" class="ghost small" type="button" @click="goLastPage">尾页</button>
        </div>
      </div>
    </section>

    <div v-if="uploadModalOpen" class="modal-backdrop" @click.self="closeUploadModal">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="uploadTitle">
        <div class="modal-head">
          <div>
            <h2 id="uploadTitle" class="modal-title">上传图片</h2>
            <p class="modal-subtitle">自动生成缩略图和真实尺寸，单张最大 50MB</p>
          </div>
          <button class="ghost small" type="button" :disabled="uploadRunning" @click="closeUploadModal">关闭</button>
        </div>
        <div class="modal-body">
          <form class="upload-box" :class="{ dragging: uploadDragging, 'has-files': uploadItems.length }" @submit.prevent="uploadImages" @dragenter.prevent="uploadDragging = true" @dragover.prevent="uploadDragging = true" @dragleave.prevent="uploadDragging = false" @drop.prevent="dropFiles">
            <div>
              <p class="upload-title">拖入图片或从相册选择</p>
              <p class="upload-note">{{ uploadMeta }}</p>
            </div>
            <div class="upload-list">
              <div v-for="item in uploadItems" :key="item.id" class="upload-item" :class="{ success: item.status === 'success', error: item.status === 'error' }">
                <div class="upload-item-head">
                  <div>
                    <div class="upload-file-name" :title="item.file.name">{{ item.file.name }}</div>
                    <div class="upload-file-meta">{{ formatBytes(item.file.size) }}</div>
                  </div>
                  <div class="upload-file-status" :class="{ success: item.status === 'success', error: item.status === 'error' }">{{ item.message }}</div>
                </div>
                <div class="upload-progress" :aria-label="item.file.name + ' 上传进度'">
                  <div class="upload-progress-bar" :style="{ width: normalizeProgress(item.progress) + '%' }"></div>
                </div>
                <a v-if="item.publicUrl" class="upload-result-link" :href="item.publicUrl" target="_blank" rel="noreferrer">{{ item.publicUrl }}</a>
              </div>
            </div>
            <div class="split-actions">
              <div class="file-button" :class="{ disabled: uploadRunning }">
                <span>{{ uploadItems.length ? "继续选择" : "从相册选择" }}</span>
                <input class="photo-input" name="file" type="file" accept="image/*,.jpg,.jpeg,.png,.gif,.webp,.avif,.heic,.heif,.bmp,.svg" multiple :disabled="uploadRunning" @change="chooseFiles" />
              </div>
              <button v-if="uploadItems.length" type="submit" :disabled="uploadRunning">开始上传</button>
              <button class="ghost" type="button" :disabled="uploadRunning" @click="resetFileInput">清空</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div v-if="toolsModalOpen" class="modal-backdrop" @click.self="closeToolsModal">
      <div class="modal modal-tools" role="dialog" aria-modal="true" aria-labelledby="toolsTitle">
        <div class="modal-head">
          <div>
            <h2 id="toolsTitle" class="modal-title">图片筛选</h2>
            <p class="modal-subtitle">{{ hasActiveFilters ? activeFilterText : "选择展示方式和筛选条件" }}</p>
          </div>
          <button class="ghost small" type="button" @click="closeToolsModal">关闭</button>
        </div>
        <div class="modal-body">
          <div class="tools-panel">
            <div class="library-filters" style="display: grid;">
              <div class="filter-field">
                <label for="modalRatioModeSelect">展示比例</label>
                <select id="modalRatioModeSelect" v-model="ratioMode" @change="changeRatioMode">
                  <option value="landscape">16:9</option>
                  <option value="portrait">9:16</option>
                  <option value="original">原比例</option>
                  <option value="masonry">原比例瀑布流</option>
                </select>
              </div>
              <div class="filter-field">
                <label for="modalDimensionFilter">真实尺寸</label>
                <select id="modalDimensionFilter" v-model="dimensionFilter" @change="reloadFromFirstPage">
                  <option value="all">全部尺寸</option>
                  <option v-for="dimension in dimensionOptions" :key="'modal-' + dimension.value" :value="dimension.value">{{ dimensionLabel(dimension) }}</option>
                </select>
              </div>
              <div class="filter-field">
                <label for="modalFileSizeFilter">文件大小</label>
                <select id="modalFileSizeFilter" v-model="fileSizeFilter" @change="changeLocalFilter">
                  <option value="all">全部大小</option>
                  <option value="small">小于 1MB</option>
                  <option value="medium">1MB - 10MB</option>
                  <option value="large">大于 10MB</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="tokenModalOpen" class="modal-backdrop" @click.self="closeTokenModal">
      <div class="modal modal-token" role="dialog" aria-modal="true" aria-labelledby="tokenTitle">
        <div class="modal-head">
          <div>
            <h2 id="tokenTitle" class="modal-title">应用令牌</h2>
            <p class="modal-subtitle">用于脚本、博客和其他应用上传图片</p>
          </div>
          <button class="ghost small" type="button" @click="closeTokenModal">关闭</button>
        </div>
        <div class="modal-body">
          <div class="token-layout">
            <section class="doc-panel">
              <h3 class="doc-title">生成上传令牌</h3>
              <form class="field" @submit.prevent="createToken">
                <label for="tokenName">令牌名称</label>
                <input id="tokenName" v-model.trim="tokenName" type="text" maxlength="40" placeholder="例如：博客脚本" />
                <button class="full" type="submit">生成令牌</button>
              </form>
              <div v-if="latestToken" class="secret-box">
                <div class="doc-copy">{{ latestTokenName ? "当前查看：" + latestTokenName : "请立即复制保存，也可稍后在列表中再次查看" }}</div>
                <div class="secret-value">{{ latestToken }}</div>
                <button class="ghost small" type="button" @click="copyLatestToken">复制令牌</button>
              </div>
              <div class="token-list">
                <div v-if="!tokens.length" class="doc-copy">还没有应用令牌</div>
                <div v-for="token in tokens" :key="token.id" class="token-item">
                  <div>
                    <div class="token-name" :title="token.name">{{ token.name }}</div>
                    <div class="token-meta">创建：{{ formatDate(token.createdAt) }}<br />使用：{{ token.lastUsedAt ? formatDate(token.lastUsedAt) : "从未使用" }}</div>
                  </div>
                  <div class="token-actions">
                    <button class="small ghost" type="button" :disabled="!token.canReveal" :title="token.canReveal ? '查看完整令牌' : '历史令牌不可查看，请重新生成'" @click="revealToken(token)">{{ token.canReveal ? "查看" : "不可查看" }}</button>
                    <button class="small danger" type="button" @click="deleteToken(token)">删除</button>
                  </div>
                </div>
              </div>
            </section>
            <section class="doc-panel">
              <h3 class="doc-title">请求文档</h3>
              <p class="doc-copy">上传接口固定为 <code>/api/upload</code>，请求头使用 Bearer Token，表单字段名固定为 <code>file</code>。可选传 <code>thumbnail</code>、<code>width</code>、<code>height</code>；不传时图库会在后续访问中自动补齐缩略图和真实尺寸。</p>
              <pre class="code-block">curl -F "file=@avatar.png" \
  -H "Authorization: Bearer npb_xxx" \
  {{ origin }}/api/upload</pre>
              <p class="doc-copy">令牌只允许上传图片，不能删除图片或管理其他令牌。</p>
            </section>
          </div>
        </div>
      </div>
    </div>

    <div v-if="previewImage" class="preview-backdrop" role="dialog" aria-modal="true" aria-label="图片预览" @click.self="closeImagePreview">
      <div class="preview-stage">
        <img class="preview-image" :src="previewImage.publicUrl" :alt="previewImage.fileName" @click.stop="closeImagePreview" />
      </div>
      <div class="preview-meta">
        <div class="preview-meta-inner">{{ previewImage.fileName || "图片预览" }} · 点击图片返回列表</div>
      </div>
    </div>

    <div v-if="statusVisible" class="toast" :class="statusTone" role="status" aria-live="polite">{{ status }}</div>
    <button v-if="showBackTop && !previewImage" class="back-to-top" type="button" aria-label="回到顶部" title="回到顶部" @click.stop="scrollToTop">↑</button>
  </main>

  <script src="https://cdn.bootcdn.net/ajax/libs/vue/3.5.13/vue.global.prod.min.js"></script>
  <script>window.Vue || document.write('<script src="https://cdn.staticfile.net/vue/3.5.13/vue.global.prod.min.js"><\\/script>')</script>
  <script>
    const { createApp, nextTick } = Vue;
    const maxUploadSizeBytes = 50 * 1024 * 1024;

    createApp({
      data() {
        return {
          authenticated: false,
          user: null,
          images: [],
          tokens: [],
          dimensions: [],
          stats: {},
          latestToken: "",
          latestTokenName: "",
          tokenName: "",
          status: "准备就绪",
          statusVisible: false,
          statusTone: "info",
          statusTimer: 0,
          loading: true,
          deleting: false,
          skeletonCount: 8,
          page: 1,
          pageSize: 10,
          pageSizeMode: this.readSavedPageSizeMode(),
          ratioMode: this.readSavedRatioMode(),
          dimensionFilter: "all",
          fileSizeFilter: "all",
          total: 0,
          totalPages: 1,
          loadingMore: false,
          showBackTop: false,
          backTopTimer: 0,
          menuOpen: false,
          statsOpen: false,
          mobileActionOpen: false,
          uploadModalOpen: false,
          toolsModalOpen: false,
          tokenModalOpen: false,
          previewImage: null,
          selectionMode: false,
          selectedIds: [],
          uploadItems: [],
          uploadRunning: false,
          uploadDragging: false,
          masonryItems: {},
          masonryHeight: 0,
          viewportTick: 0,
          pendingThumbnailJobs: {},
          pendingDimensionJobs: {},
          pullStartY: 0,
          pullDistance: 0,
          pullTracking: false,
          pullRefreshing: false,
          origin: window.location.origin,
        };
      },
      computed: {
        currentUserLabel() {
          const user = this.user || {};
          return this.authenticated ? (user.name || user.preferredUsername || user.email || "已登录") : "访客";
        },
        filteredImages() {
          return this.images.filter((image) => this.matchesFileSizeFilter(image, this.fileSizeFilter));
        },
        selectedCount() {
          return this.selectedIds.length;
        },
        storagePercent() {
          const totalBytes = Number(this.stats.totalBytes || 0);
          const usedBytes = Number(this.stats.usedBytes || 0);
          if (!totalBytes) return 0;
          return Math.max(0, Math.min(100, Math.round((usedBytes / totalBytes) * 1000) / 10));
        },
        hasActiveFilters() {
          return this.dimensionFilter !== "all" || this.fileSizeFilter !== "all" || this.ratioMode !== "masonry";
        },
        activeFilterText() {
          const filters = [];
          if (this.ratioMode !== "masonry") filters.push("展示：" + this.ratioModeLabel(this.ratioMode));
          if (this.dimensionFilter !== "all") filters.push("尺寸：" + this.dimensionFilter);
          if (this.fileSizeFilter !== "all") filters.push("大小：" + this.fileSizeLabel(this.fileSizeFilter));
          return filters.join(" · ");
        },
        emptyTitle() {
          return this.total > 0 && this.hasActiveFilters ? "没有符合条件的图片" : "还没有图片";
        },
        emptyCopy() {
          return this.total > 0 && this.hasActiveFilters ? "调整筛选条件后再看看。" : "上传第一张图片后会出现在这里。";
        },
        usesMasonryLayout() {
          return this.ratioMode === "original" || this.ratioMode === "masonry";
        },
        usesInfiniteMasonry() {
          return this.ratioMode === "masonry";
        },
        galleryClasses() {
          return {
            "ratio-portrait": this.ratioMode === "portrait",
            "ratio-original": this.usesMasonryLayout,
            "selection-mode": this.selectionMode,
          };
        },
        galleryStyle() {
          return this.usesMasonryLayout ? { height: this.masonryHeight + "px" } : {};
        },
        pageInfo() {
          return "第 " + this.page + " / " + this.totalPages + " 页 · 每页 " + this.pageSize + " 张";
        },
        librarySummary() {
          const start = this.total === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
          const end = this.usesInfiniteMasonry ? this.images.length : Math.min(this.page * this.pageSize, this.total);
          if (!this.total) return "公开浏览，等待第一张图片";
          return this.usesInfiniteMasonry
            ? "共 " + this.total + " 张，已展示 " + end
            : "共 " + this.total + " 张，当前 " + start + "-" + end;
        },
        dimensionOptions() {
          return [...this.dimensions].sort((left, right) => {
            const leftArea = (left.width || 0) * (left.height || 0);
            const rightArea = (right.width || 0) * (right.height || 0);
            return rightArea - leftArea || (right.width || 0) - (left.width || 0) || (right.height || 0) - (left.height || 0);
          });
        },
        pageSizeOptions() {
          this.viewportTick;
          if (this.isSmallViewport()) {
            return [
              { value: "auto", label: "自动（10张）" },
              { value: "10", label: "每页 10 张" },
              { value: "20", label: "每页 20 张" },
              { value: "30", label: "每页 30 张" },
              { value: "50", label: "每页 50 张" },
            ];
          }

          const base = this.fourRowPageSize();
          const values = Array.from(new Set([base, base * 2, base * 3, base * 4])).filter((value) => value <= 50);
          return [
            { value: "auto", label: "自动四行（" + base + "张）" },
            ...values.map((value) => ({ value: String(value), label: "每页 " + value + " 张" })),
          ];
        },
        uploadMeta() {
          if (!this.uploadItems.length) return "支持常见图片格式，单张最大 50MB";
          if (this.uploadItems.length === 1) {
            const file = this.uploadItems[0].file;
            return file.name + " · " + this.formatBytes(file.size);
          }
          const totalBytes = this.uploadItems.reduce((sum, item) => sum + item.file.size, 0);
          return "已选择 " + this.uploadItems.length + " 张 · 合计 " + this.formatBytes(totalBytes);
        },
        pullRefreshVisible() {
          return this.pullRefreshing || this.pullDistance > 8;
        },
        pullRefreshText() {
          if (this.pullRefreshing) return "正在刷新";
          return this.pullDistance >= 72 ? "松手刷新" : "下拉刷新";
        },
        pullRefreshStyle() {
          const offset = this.pullRefreshing ? 20 : Math.min(42, this.pullDistance * .45);
          return { transform: "translate(-50%, " + offset + "px)" };
        },
      },
      watch: {
        images: {
          deep: true,
          handler() {
            this.queueMasonryLayout();
          },
        },
        filteredImages() {
          this.queueMasonryLayout();
        },
        ratioMode() {
          this.queueMasonryLayout();
        },
      },
      mounted() {
        this.boot();
        this.bindRootEvents();
        this.syncBackTopVisibility();
        this.backTopTimer = window.setInterval(this.syncBackTopVisibility, 300);
        window.addEventListener("resize", this.debounce(this.handleResize, 160));
        window.addEventListener("scroll", this.debounce(this.handleScroll, 120));
        window.addEventListener("keydown", (event) => {
          if (event.key === "Escape") this.closeModals();
        });
      },
      methods: {
        async boot() {
          try {
            const me = await this.requestJson("/api/auth/status");
            this.authenticated = Boolean(me.authenticated);
            this.user = me.user || null;
            if (this.authenticated) await this.loadTokens();
            await this.loadStats();
            await this.loadDimensionOptions();
            await this.loadImages();
          } catch (error) {
            this.setStatus(error.message || "页面初始化失败", "error");
          } finally {
            this.loading = false;
          }
        },
        async requestJson(url, options = {}) {
          const response = await fetch(url, options);
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(data.error || "请求失败");
          return data;
        },
        async loadImages() {
          this.pageSize = this.calculatePageSize();
          this.loadingMore = false;
          const result = await this.fetchImagesPage(this.page, this.pageSize);
          this.images = (result.images || []).map(this.normalizeImage);
          const pagination = result.pagination || {};
          this.page = pagination.page || this.page;
          this.pageSize = pagination.pageSize || this.pageSize;
          this.total = pagination.total || this.images.length;
          this.totalPages = pagination.totalPages || 1;
          if (this.page > this.totalPages && this.page > 1) {
            this.page = this.totalPages;
            return this.loadImages();
          }
          this.pruneSelection();
          this.queueMasonryLayout();
          if (this.usesInfiniteMasonry) void this.maybeLoadMoreImages();
        },
        async reloadImagesAfterDelete(displayedBeforeDelete, deletedCount) {
          if (!this.usesInfiniteMasonry) {
            await this.loadImages();
            return;
          }

          this.pageSize = this.calculatePageSize();
          this.loadingMore = false;
          const firstResult = await this.fetchImagesPage(1, this.pageSize);
          let images = (firstResult.images || []).map(this.normalizeImage);
          let pagination = firstResult.pagination || {};
          let currentPage = pagination.page || 1;
          const totalAfterDelete = pagination.total || images.length;
          const targetPage = this.targetPageAfterDelete(displayedBeforeDelete, deletedCount, this.pageSize, totalAfterDelete);

          while (currentPage < targetPage) {
            const nextPage = currentPage + 1;
            const nextResult = await this.fetchImagesPage(nextPage, this.pageSize);
            images = images.concat((nextResult.images || []).map(this.normalizeImage));
            pagination = nextResult.pagination || pagination;
            currentPage = pagination.page || nextPage;
            if (currentPage >= (pagination.totalPages || targetPage)) break;
          }

          this.images = images;
          this.page = currentPage;
          this.pageSize = pagination.pageSize || this.pageSize;
          this.total = pagination.total || totalAfterDelete;
          this.totalPages = pagination.totalPages || Math.max(1, Math.ceil(this.total / this.pageSize));
          this.pruneSelection();
          this.queueMasonryLayout();
          void this.maybeLoadMoreImages();
        },
        targetPageAfterDelete(displayedBeforeDelete, deletedCount, pageSize, totalAfterDelete) {
          const safePageSize = Math.max(1, Math.floor(pageSize || 1));
          const targetVisibleCount = Math.max(1, displayedBeforeDelete || 0);
          const targetPage = Math.max(1, Math.ceil(targetVisibleCount / safePageSize));
          const totalPages = Math.max(1, Math.ceil(Math.max(0, totalAfterDelete || 0) / safePageSize));
          return Math.min(targetPage, totalPages);
        },
        async maybeLoadMoreImages() {
          if (this.loadingMore || this.page >= this.totalPages) return;
          const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
          if (remaining > 900) return;

          this.loadingMore = true;
          try {
            const nextPage = this.page + 1;
            const result = await this.fetchImagesPage(nextPage, this.pageSize);
            const nextImages = (result.images || []).map(this.normalizeImage);
            this.images = this.images.concat(nextImages);
            const pagination = result.pagination || {};
            this.page = pagination.page || nextPage;
            this.total = pagination.total || this.total;
            this.totalPages = pagination.totalPages || this.totalPages;
            this.pruneSelection();
            this.queueMasonryLayout();
          } catch (error) {
            this.setStatus(error.message, "error");
          } finally {
            this.loadingMore = false;
          }
        },
        async fetchImagesPage(page, pageSize) {
          const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
          if (this.dimensionFilter !== "all") params.set("dimension", this.dimensionFilter);
          return this.requestJson("/api/images?" + params.toString());
        },
        async loadStats() {
          this.stats = await this.requestJson("/api/stats");
        },
        async loadDimensionOptions() {
          try {
            const result = await this.requestJson("/api/image-dimensions");
            this.dimensions = result.dimensions || [];
          } catch (error) {
            console.warn("读取真实尺寸列表失败", error);
          }
        },
        async loadTokens() {
          if (!this.authenticated) return;
          const result = await this.requestJson("/api/tokens");
          this.tokens = result.tokens || [];
        },
        bindRootEvents() {
          const root = document.querySelector("#app");
          if (!root) return;
          root.addEventListener("click", () => this.closeFloating());
          root.addEventListener("touchstart", (event) => this.startPullRefresh(event), { passive: true });
          root.addEventListener("touchmove", (event) => this.movePullRefresh(event), { passive: true });
          root.addEventListener("touchend", () => {
            void this.endPullRefresh();
          });
          root.addEventListener("touchcancel", () => this.cancelPullRefresh());
        },
        normalizeImage(image) {
          return {
            ...image,
            previewMode: "thumb",
            dimensionsSaved: false,
          };
        },
        typeLabel(image) {
          return String(image.mimeType || "image").replace("image/", "").toUpperCase();
        },
        previewSrc(image) {
          return image.previewMode === "original" ? image.publicUrl : (image.thumbnailUrl || image.publicUrl);
        },
        handlePreviewLoad(image) {
          if (!image.width || !image.height) this.hydrateLegacyDimensions(image);
        },
        async handlePreviewError(image) {
          if (image.previewMode === "thumb") {
            image.previewMode = "generating";
            await this.hydrateLegacyThumbnail(image);
            return;
          }
          image.previewMode = "failed";
        },
        async hydrateLegacyDimensions(image) {
          if (image.width || image.height || this.pendingDimensionJobs[image.id]) return;
          this.pendingDimensionJobs[image.id] = true;
          try {
            await this.saveImageDimensions(image);
            await this.loadDimensionOptions();
          } catch (error) {
            console.warn("旧图真实尺寸补全失败", error);
          } finally {
            delete this.pendingDimensionJobs[image.id];
          }
        },
        async saveImageDimensions(image) {
          if (image.dimensionsSaved) return;
          image.dimensionsSaved = true;
          try {
            const result = await this.requestJson("/api/images/" + encodeURIComponent(image.id) + "/dimensions", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: "{}",
            });
            if (result.width && result.height) {
              image.width = result.width;
              image.height = result.height;
              this.addDimensionOption(image.width, image.height);
            }
          } catch (error) {
            image.dimensionsSaved = false;
            console.warn("保存图片真实尺寸失败", error);
          }
        },
        async hydrateLegacyThumbnail(image) {
          if (this.pendingThumbnailJobs[image.id]) return;
          this.pendingThumbnailJobs[image.id] = true;
          try {
            const response = await fetch(this.originalProbeUrl(image.publicUrl));
            if (!response.ok) throw new Error("原图读取失败");
            const imageInfo = await this.getImageInfo(await response.blob());
            if (!image.width || !image.height) void this.saveImageDimensions(image);
            if (!imageInfo.thumbnail) throw new Error("缩略图生成失败");

            const formData = new FormData();
            formData.append("thumbnail", imageInfo.thumbnail, "thumbnail.webp");
            const result = await this.requestJson("/api/images/" + encodeURIComponent(image.id) + "/thumbnail", {
              method: "POST",
              body: formData,
            });
            image.thumbnailUrl = result.thumbnailUrl || image.thumbnailUrl;
            image.previewMode = "thumb";
          } catch (error) {
            image.previewMode = "original";
            console.warn("旧图缩略图补全失败", error);
          } finally {
            delete this.pendingThumbnailJobs[image.id];
          }
        },
        originalProbeUrl(publicUrl) {
          return publicUrl + (publicUrl.includes("?") ? "&" : "?") + "thumbgen=1";
        },
        imageCardStyle(image) {
          if (!this.usesMasonryLayout) {
            return image.width && image.height ? { "--image-ratio": image.width + " / " + image.height } : {};
          }
          const item = this.masonryItems[image.id] || {};
          return {
            "--masonry-width": (item.width || 360) + "px",
            "--masonry-height": (item.height || 203) + "px",
            "--masonry-x": (item.x || 0) + "px",
            "--masonry-y": (item.y || 0) + "px",
          };
        },
        queueMasonryLayout() {
          nextTick(() => this.updateMasonryLayout());
        },
        updateMasonryLayout() {
          if (!this.usesMasonryLayout) {
            this.masonryItems = {};
            this.masonryHeight = 0;
            return;
          }
          const gallery = this.$refs.gallery;
          const gap = 1;
          const minColumnWidth = this.isSmallViewport() ? 160 : 360;
          const containerWidth = gallery?.clientWidth || document.querySelector(".library")?.clientWidth || window.innerWidth;
          const columnCount = this.isSmallViewport() ? 2 : Math.max(1, Math.floor((containerWidth + gap) / (minColumnWidth + gap)));
          const columnWidth = columnCount === 1 ? containerWidth : (containerWidth - gap * (columnCount - 1)) / columnCount;
          const columns = Array.from({ length: columnCount }, () => 0);
          const items = {};

          for (const image of this.filteredImages) {
            const span = 1;
            const slot = this.shortestMasonrySlot(columns, span);
            const x = slot.index * (columnWidth + gap);
            const width = columnWidth * span + gap * (span - 1);
            const height = width * this.imageRatio(image);
            items[image.id] = { x, y: slot.height, width, height };
            const nextHeight = slot.height + height + gap;
            for (let index = slot.index; index < slot.index + span; index += 1) columns[index] = nextHeight;
          }

          this.masonryItems = items;
          this.masonryHeight = Math.max(0, ...columns) || 0;
        },
        shortestMasonrySlot(columns, span) {
          let bestIndex = 0;
          let bestHeight = Number.POSITIVE_INFINITY;
          for (let index = 0; index <= columns.length - span; index += 1) {
            const height = Math.max(...columns.slice(index, index + span));
            if (height < bestHeight) {
              bestHeight = height;
              bestIndex = index;
            }
          }
          return { index: bestIndex, height: bestHeight === Number.POSITIVE_INFINITY ? 0 : bestHeight };
        },
        imageRatio(image) {
          if (!image.width || !image.height) return 9 / 16;
          return image.height / image.width;
        },
        handleImageClick(image) {
          if (this.selectionMode && this.authenticated) {
            this.toggleSelectedById(image.id);
            return;
          }
          this.openImagePreview(image);
        },
        openImagePreview(image) {
          this.previewImage = image;
          this.closeFloating();
        },
        closeImagePreview() {
          this.previewImage = null;
        },
        matchesFileSizeFilter(image, selectedSize) {
          if (selectedSize === "small") return image.size < 1024 * 1024;
          if (selectedSize === "medium") return image.size >= 1024 * 1024 && image.size <= 10 * 1024 * 1024;
          if (selectedSize === "large") return image.size > 10 * 1024 * 1024;
          return true;
        },
        dimensionLabel(dimension) {
          return dimension.count ? dimension.value + " · " + dimension.count + " 张" : dimension.value;
        },
        addDimensionOption(width, height) {
          const value = width + "x" + height;
          if (!this.dimensions.some((dimension) => dimension.value === value)) {
            this.dimensions.push({ width, height, count: 1, value });
          }
        },
        async changeRatioMode() {
          this.saveRatioMode(this.ratioMode);
          this.page = 1;
          this.clearSelection();
          await this.loadImages();
        },
        async reloadFromFirstPage() {
          this.page = 1;
          this.clearSelection();
          await this.loadImages();
        },
        changeLocalFilter() {
          this.clearSelection();
          this.queueMasonryLayout();
          if (this.usesInfiniteMasonry) void this.maybeLoadMoreImages();
        },
        async changePageSize() {
          this.savePageSizeMode(this.pageSizeMode);
          this.page = 1;
          await this.loadImages();
          this.scrollLibraryToTop();
        },
        async goFirstPage() {
          if (this.page <= 1) return;
          this.page = 1;
          this.clearSelection();
          await this.loadImages();
          this.scrollLibraryToTop();
        },
        async goPrevPage() {
          if (this.page <= 1) return;
          this.page -= 1;
          this.clearSelection();
          await this.loadImages();
          this.scrollLibraryToTop();
        },
        async goNextPage() {
          if (this.page >= this.totalPages) return;
          this.page += 1;
          this.clearSelection();
          await this.loadImages();
          this.scrollLibraryToTop();
        },
        async goLastPage() {
          if (this.page >= this.totalPages) return;
          this.page = this.totalPages;
          this.clearSelection();
          await this.loadImages();
          this.scrollLibraryToTop();
        },
        enterSelectionMode() {
          if (!this.authenticated) return;
          this.selectionMode = true;
          this.mobileActionOpen = false;
          this.setStatus("已进入批量选择模式");
        },
        exitSelectionMode() {
          this.selectionMode = false;
          this.clearSelection();
        },
        selectCurrentPage() {
          this.selectedIds = Array.from(new Set(this.filteredImages.map((image) => image.id)));
        },
        clearSelection() {
          this.selectedIds = [];
        },
        pruneSelection() {
          const visibleIds = new Set(this.images.map((image) => image.id));
          this.selectedIds = this.selectedIds.filter((id) => visibleIds.has(id));
        },
        isSelected(id) {
          return this.selectedIds.includes(id);
        },
        toggleSelected(id, event) {
          if (event.currentTarget.checked) {
            if (!this.selectedIds.includes(id)) this.selectedIds.push(id);
            return;
          }
          this.selectedIds = this.selectedIds.filter((item) => item !== id);
        },
        toggleSelectedById(id) {
          if (this.selectedIds.includes(id)) {
            this.selectedIds = this.selectedIds.filter((item) => item !== id);
            return;
          }
          this.selectedIds.push(id);
        },
        async deleteSelectedImages() {
          const ids = [...this.selectedIds];
          if (!ids.length) return;
          if (!confirm("确定删除已选择的 " + ids.length + " 张图片吗？此操作不能撤销。")) return;
          const displayedBeforeDelete = this.images.length;

          try {
            this.deleting = true;
            this.setStatus("正在删除 " + ids.length + " 张图片...");
            const results = await Promise.allSettled(ids.map((id) => this.requestJson("/api/images/" + encodeURIComponent(id), { method: "DELETE" })));
            const failedCount = results.filter((result) => result.status === "rejected").length;
            const deletedCount = ids.length - failedCount;
            this.clearSelection();
            await this.loadStats();
            await this.reloadImagesAfterDelete(displayedBeforeDelete, deletedCount);
            this.setStatus(failedCount ? "已删除 " + deletedCount + " 张，失败 " + failedCount + " 张" : "已删除 " + ids.length + " 张图片", failedCount ? "error" : "success");
          } catch (error) {
            this.setStatus(error.message, "error");
          } finally {
            this.deleting = false;
          }
        },
        openUploadModal() {
          if (!this.authenticated) return this.redirectToLogin();
          this.uploadModalOpen = true;
          this.mobileActionOpen = false;
          this.menuOpen = false;
        },
        closeUploadModal() {
          if (this.uploadRunning) return;
          this.uploadModalOpen = false;
          this.resetFileInput();
        },
        chooseFiles(event) {
          this.syncSelectedFiles(event.target.files);
          event.target.value = "";
        },
        dropFiles(event) {
          this.uploadDragging = false;
          this.syncSelectedFiles(event.dataTransfer.files);
        },
        syncSelectedFiles(fileList) {
          const files = Array.from(fileList || []).filter(this.isImageFile);
          const now = Date.now();
          this.uploadItems.push(...files.map((file, index) => ({
            id: now + "-" + index + "-" + Math.random().toString(16).slice(2),
            file,
            progress: 0,
            status: "waiting",
            message: "等待上传",
            publicUrl: "",
          })));
        },
        resetFileInput() {
          this.uploadItems = [];
        },
        isImageFile(file) {
          if (file.type.startsWith("image/")) return true;
          return /\.(jpe?g|png|gif|webp|avif|heic|heif|bmp|svg)$/i.test(file.name);
        },
        updateUploadItem(id, patch) {
          const item = this.uploadItems.find((entry) => entry.id === id);
          if (item) Object.assign(item, patch);
        },
        async uploadImages() {
          if (!this.uploadItems.length || this.uploadRunning) return;
          this.uploadRunning = true;
          this.setStatus("准备上传 " + this.uploadItems.length + " 张图片...");
          let successCount = 0;
          let failedCount = 0;

          try {
            for (const item of this.uploadItems) {
              const file = item.file;
              if (file.size > maxUploadSizeBytes) {
                failedCount += 1;
                this.updateUploadItem(item.id, { status: "error", progress: 100, message: "图片不能超过 50MB" });
                continue;
              }

              try {
                this.updateUploadItem(item.id, { status: "preparing", progress: 0, message: "正在生成缩略图..." });
                const imageInfo = await this.getImageInfo(file);
                const formData = new FormData();
                formData.append("file", file);
                if (imageInfo.width && imageInfo.height) {
                  formData.append("width", String(imageInfo.width));
                  formData.append("height", String(imageInfo.height));
                }
                if (imageInfo.thumbnail) {
                  formData.append("thumbnail", imageInfo.thumbnail, "thumbnail.webp");
                }

                this.updateUploadItem(item.id, { status: "uploading", progress: 0, message: "正在上传..." });
                const result = await this.uploadFormData("/api/upload", formData, (progress) => {
                  this.updateUploadItem(item.id, { progress });
                });
                successCount += 1;
                this.updateUploadItem(item.id, {
                  status: "success",
                  progress: 100,
                  message: "上传完成",
                  publicUrl: result.image.publicUrl,
                });
              } catch (error) {
                failedCount += 1;
                this.updateUploadItem(item.id, { status: "error", progress: 100, message: error.message || "上传失败" });
              }
            }

            this.page = 1;
            if (successCount > 0) {
              await this.loadStats();
              await this.loadDimensionOptions();
              await this.loadImages();
            }
            this.setStatus(failedCount ? "已上传 " + successCount + " 张，失败 " + failedCount + " 张" : "已上传 " + successCount + " 张图片", failedCount ? "error" : "success");
          } finally {
            this.uploadRunning = false;
          }
        },
        uploadFormData(url, formData, onProgress) {
          return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("POST", url);
            xhr.responseType = "json";
            xhr.upload.addEventListener("progress", (event) => {
              if (!event.lengthComputable) return;
              onProgress(Math.round((event.loaded / event.total) * 100));
            });
            xhr.addEventListener("load", () => {
              const data = xhr.response || {};
              if (xhr.status >= 200 && xhr.status < 300) {
                resolve(data);
                return;
              }
              reject(new Error(data.error || "请求失败"));
            });
            xhr.addEventListener("error", () => reject(new Error("网络异常，上传失败")));
            xhr.addEventListener("abort", () => reject(new Error("上传已取消")));
            xhr.send(formData);
          });
        },
        async getImageInfo(file) {
          if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
            return { thumbnail: null, width: 0, height: 0 };
          }

          try {
            const bitmap = await createImageBitmap(file);
            const sourceWidth = bitmap.width;
            const sourceHeight = bitmap.height;
            const maxSize = 560;
            const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
            const width = Math.max(1, Math.round(bitmap.width * scale));
            const height = Math.max(1, Math.round(bitmap.height * scale));
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext("2d");
            if (!context) return { thumbnail: null, width: sourceWidth, height: sourceHeight };
            context.drawImage(bitmap, 0, 0, width, height);
            bitmap.close();

            const thumbnail = await new Promise((resolve) => {
              canvas.toBlob((blob) => resolve(blob), "image/webp", 0.78);
            });
            return { thumbnail, width: sourceWidth, height: sourceHeight };
          } catch (error) {
            console.warn("缩略图生成失败", error);
            return { thumbnail: null, width: 0, height: 0 };
          }
        },
        openToolsModal() {
          this.toolsModalOpen = true;
          this.mobileActionOpen = false;
        },
        closeToolsModal() {
          this.toolsModalOpen = false;
        },
        async openTokenModal() {
          if (!this.authenticated) return this.redirectToLogin();
          this.tokenModalOpen = true;
          this.mobileActionOpen = false;
          this.menuOpen = false;
          await this.loadTokens();
        },
        closeTokenModal() {
          this.tokenModalOpen = false;
          this.tokenName = "";
          this.latestTokenName = "";
        },
        async createToken() {
          try {
            this.setStatus("正在生成上传令牌...");
            const result = await this.requestJson("/api/tokens", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ name: this.tokenName }),
            });
            this.latestToken = result.token;
            this.latestTokenName = "";
            this.tokenName = "";
            await this.loadTokens();
            this.setStatus("上传令牌已生成", "success");
          } catch (error) {
            this.setStatus(error.message, "error");
          }
        },
        async revealToken(token) {
          try {
            this.setStatus("正在读取上传令牌...");
            const result = await this.requestJson("/api/tokens/" + encodeURIComponent(token.id));
            this.latestToken = result.token;
            this.latestTokenName = token.name;
            this.setStatus("上传令牌已显示", "success");
          } catch (error) {
            this.setStatus(error.message, "error");
          }
        },
        async deleteToken(token) {
          if (!confirm("确定删除这个上传令牌吗？使用它的应用会立即无法上传。")) return;
          try {
            await this.requestJson("/api/tokens/" + encodeURIComponent(token.id), { method: "DELETE" });
            if (this.latestTokenName === token.name) {
              this.latestToken = "";
              this.latestTokenName = "";
            }
            await this.loadTokens();
            this.setStatus("上传令牌已删除", "success");
          } catch (error) {
            this.setStatus(error.message, "error");
          }
        },
        async copyLatestToken() {
          if (!this.latestToken) return this.setStatus("没有可复制的令牌");
          await navigator.clipboard.writeText(this.latestToken);
          this.setStatus("上传令牌已复制", "success");
        },
        closeFloating() {
          this.menuOpen = false;
          this.statsOpen = false;
          this.mobileActionOpen = false;
        },
        closeModals() {
          this.menuOpen = false;
          this.mobileActionOpen = false;
          this.toolsModalOpen = false;
          this.tokenModalOpen = false;
          this.previewImage = null;
          this.closeUploadModal();
        },
        redirectToLogin() {
          const returnTo = window.location.pathname + window.location.search + window.location.hash;
          window.location.href = "/auth/login?return_to=" + encodeURIComponent(returnTo);
        },
        logout() {
          window.location.href = "/auth/logout";
        },
        setStatus(message, tone = "info") {
          this.status = message;
          this.statusTone = tone;
          this.statusVisible = true;
          window.clearTimeout(this.statusTimer);
          this.statusTimer = window.setTimeout(() => {
            this.statusVisible = false;
          }, tone === "error" ? 4200 : 2600);
        },
        handleResize() {
          this.viewportTick += 1;
          const nextPageSize = this.calculatePageSize();
          if (nextPageSize === this.pageSize) {
            this.updateMasonryLayout();
            return;
          }
          this.pageSize = nextPageSize;
          this.page = 1;
          void this.loadImages();
        },
        handleScroll() {
          this.syncBackTopVisibility();
          if (this.usesInfiniteMasonry) void this.maybeLoadMoreImages();
        },
        syncBackTopVisibility() {
          this.showBackTop = window.scrollY > Math.max(420, window.innerHeight * 0.55);
        },
        scrollToTop() {
          this.closeFloating();
          window.scrollTo({ top: 0, behavior: "smooth" });
          window.setTimeout(() => {
            this.syncBackTopVisibility();
          }, 420);
        },
        startPullRefresh(event) {
          if (this.uploadModalOpen || this.toolsModalOpen || this.tokenModalOpen || this.previewImage) return;
          if (!this.isSmallViewport() || this.pullRefreshing || window.scrollY > 0) return;
          const touch = event.touches && event.touches[0];
          if (!touch) return;
          this.pullStartY = touch.clientY;
          this.pullDistance = 0;
          this.pullTracking = true;
        },
        movePullRefresh(event) {
          if (!this.pullTracking || this.pullRefreshing) return;
          const touch = event.touches && event.touches[0];
          if (!touch) return;
          const distance = touch.clientY - this.pullStartY;
          this.pullDistance = Math.max(0, Math.min(120, distance));
        },
        async endPullRefresh() {
          if (!this.pullTracking) return;
          const shouldRefresh = this.pullDistance >= 72;
          this.pullTracking = false;
          if (!shouldRefresh) {
            this.pullDistance = 0;
            return;
          }
          await this.refreshGallery();
        },
        cancelPullRefresh() {
          if (this.pullRefreshing) return;
          this.pullTracking = false;
          this.pullDistance = 0;
        },
        async refreshGallery() {
          if (this.pullRefreshing) return;
          this.pullRefreshing = true;
          this.pullDistance = 90;
          try {
            this.page = 1;
            this.clearSelection();
            await Promise.all([this.loadStats(), this.loadDimensionOptions()]);
            await this.loadImages();
            this.setStatus("图库已刷新", "success");
          } catch (error) {
            this.setStatus(error.message || "刷新失败", "error");
          } finally {
            this.pullRefreshing = false;
            this.pullDistance = 0;
          }
        },
        calculatePageSize() {
          if (this.usesInfiniteMasonry) return this.isSmallViewport() ? 10 : this.fourRowPageSize();
          if (this.pageSizeMode && this.pageSizeMode !== "auto") {
            const selected = Number(this.pageSizeMode);
            const allowed = this.pageSizeOptions.map((option) => Number(option.value)).filter(Number.isFinite);
            if (allowed.includes(selected)) return selected;
          }
          return this.isSmallViewport() ? 10 : this.fourRowPageSize();
        },
        fourRowPageSize() {
          return Math.max(4, this.estimateGridColumnCount() * 4);
        },
        estimateGridColumnCount() {
          const width = this.$refs.gallery?.clientWidth || document.querySelector(".library")?.clientWidth || window.innerWidth;
          if (this.isSmallViewport()) return 2;
          return Math.max(1, Math.floor((width + 1) / 239));
        },
        isSmallViewport() {
          return window.matchMedia("(max-width: 640px)").matches;
        },
        scrollLibraryToTop() {
          const library = document.querySelector(".library");
          const top = Math.max(0, library.getBoundingClientRect().top + window.scrollY - 8);
          window.scrollTo({ top, behavior: "smooth" });
        },
        debounce(callback, delay) {
          let timer = 0;
          return (...args) => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => callback(...args), delay);
          };
        },
        readSavedPageSizeMode() {
          try {
            return localStorage.getItem("pageSizeMode") || "auto";
          } catch {
            return "auto";
          }
        },
        savePageSizeMode(value) {
          try {
            localStorage.setItem("pageSizeMode", value);
          } catch {
            // 浏览器禁用本地存储时，仅保留本次页面状态。
          }
        },
        readSavedRatioMode() {
          try {
            if (window.matchMedia("(max-width: 640px)").matches) return "masonry";
            const value = localStorage.getItem("ratioMode");
            return this.normalizeRatioMode(value);
          } catch {
            return "masonry";
          }
        },
        saveRatioMode(value) {
          try {
            localStorage.setItem("ratioMode", value);
          } catch {
            // 浏览器禁用本地存储时，仅保留本次页面状态。
          }
        },
        normalizeRatioMode(value) {
          return ["landscape", "portrait", "original", "masonry"].includes(value) ? value : "masonry";
        },
        ratioModeLabel(value) {
          return ({
            landscape: "16:9",
            portrait: "9:16",
            original: "原比例",
            masonry: "原比例瀑布流",
          })[value] || "原比例瀑布流";
        },
        fileSizeLabel(value) {
          return ({
            small: "小于 1MB",
            medium: "1MB - 10MB",
            large: "大于 10MB",
          })[value] || "全部大小";
        },
        normalizeProgress(progress) {
          return Math.max(0, Math.min(100, progress || 0));
        },
        formatBytes(bytes) {
          if (bytes < 1024) return bytes + " B";
          if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
          if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
          return (bytes / 1024 / 1024 / 1024).toFixed(2).replace(/\.00$/, "") + " GB";
        },
        formatCompactNumber(value) {
          return new Intl.NumberFormat("zh-CN", { notation: "compact", maximumFractionDigits: 1 }).format(value);
        },
        formatDate(value) {
          return new Intl.DateTimeFormat("zh-CN", {
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date(value));
        },
      },
    }).mount("#app");
  </script>
</body>
</html>`;
}
