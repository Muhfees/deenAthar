import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import nextConfig from '@/next.config';
import {
  CONTENT_SECURITY_POLICY,
  SECURITY_HEADERS,
} from './security-headers';
import { PLACEHOLDER_SLUGS } from './site';

describe('Stage 8 security headers and hardening', () => {
  it('defines all required production security headers', () => {
    const byKey = new Map(SECURITY_HEADERS.map((h) => [h.key, h.value]));

    expect(byKey.get('X-Content-Type-Options')).toBe('nosniff');
    expect(byKey.get('X-Frame-Options')).toBe('DENY');
    expect(byKey.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin'
    );
    expect(byKey.get('Strict-Transport-Security')).toContain('max-age=');
    expect(byKey.get('Permissions-Policy')).toContain('geolocation=(self)');
    expect(byKey.get('Permissions-Policy')).toContain('camera=()');
    expect(byKey.get('Permissions-Policy')).toContain('microphone=()');
  });

  it('configures a tight CSP permitting Supabase and EveryAyah audio only', () => {
    expect(CONTENT_SECURITY_POLICY).toContain("default-src 'self'");
    expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'none'");
    expect(CONTENT_SECURITY_POLICY).toContain('https://everyayah.com');
    expect(CONTENT_SECURITY_POLICY).toContain('https://*.supabase.co');
  });

  it('disables X-Powered-By and attaches security headers in next.config.ts', async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    expect(typeof nextConfig.headers).toBe('function');
    const rules = await nextConfig.headers!();
    expect(rules[0].source).toBe('/:path*');
    expect(rules[0].headers.length).toBeGreaterThanOrEqual(6);
  });
});

describe('Privacy page and launch checklist', () => {
  it('serves /privacy as a dedicated page and includes it in sitemap.xml', () => {
    expect(PLACEHOLDER_SLUGS).not.toContain('privacy');
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain('https://deenathar.org/privacy');
  });

  it('includes a launch checklist covering domain, Cloudflare, hosting, backups, and donations', () => {
    const doc = fs.readFileSync(
      path.join(process.cwd(), 'docs', 'LAUNCH_CHECKLIST.md'),
      'utf8'
    );
    expect(doc).toContain('Vercel');
    expect(doc).toContain('Cloudflare');
    expect(doc).toContain('pg_dump');
    expect(doc).toContain('donations');
    expect(doc).toContain('securityheaders.com');
  });
});
