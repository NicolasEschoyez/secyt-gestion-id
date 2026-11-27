import { symbols } from './config.js';

export function ico(name, size = 18) {
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[name] || symbols.file}</svg>`
  }
export function esc(v = '') {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  }
export function today() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  }
export function now() {
    return new Date().toISOString()
  }
export function dateStr(t) {
    if (!t) return '—';
    try {
      const d = /^\d{4}-\d{2}-\d{2}$/.test(t) ? new Date(t + 'T12:00:00') : new Date(t);
      return d.toLocaleDateString('es-AR')
    } catch {
      return t
    }
  }
export function money(n) {
    return Number(n || 0).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 })
  }
export function id() {
    return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
  }
