export const META_PIXEL_ID = "30238320855755890";

type PixelParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[] };
    _fbq?: unknown;
  }
}

const fired = new Set<string>();

export function trackMeta(event: string, params?: PixelParams, options?: { onceKey?: string; custom?: boolean }) {
  if (typeof window === "undefined") return;
  if (options?.onceKey) {
    if (fired.has(options.onceKey)) return;
    fired.add(options.onceKey);
  }
  if (typeof window.fbq !== "function") return;
  if (options?.custom) {
    window.fbq("trackCustom", event, params ?? {});
    return;
  }
  window.fbq("track", event, params ?? {});
}

export function trackPageViewAlways(pathname: string) {
  trackMeta("PageView", { page_path: pathname });
}

export function trackViewContent(params: {
  content_name: string;
  content_category: string;
  content_type: string;
}) {
  trackMeta("ViewContent", params);
}

export function trackViewAccommodation(params: { content_name: string; content_ids: string }) {
  trackMeta("ViewAccommodation", params, { custom: true, onceKey: `ViewAccommodation:${params.content_ids}` });
}

export function trackFormStart(formName: string) {
  trackMeta("FormStart", { form_name: formName }, { custom: true, onceKey: `FormStart:${formName}` });
}

export function trackLead(params: { content_name: string; content_category?: string }) {
  trackMeta("Lead", params);
}

export function trackWhatsAppClick() {
  trackMeta("WhatsAppClick", undefined, { custom: true });
}

export function trackPhoneClick() {
  trackMeta("PhoneClick", undefined, { custom: true });
}

export function trackEmailClick() {
  trackMeta("EmailClick", undefined, { custom: true });
}

export function trackCtaClick(label?: string) {
  trackMeta("CTAClick", label ? { content_name: label } : undefined, { custom: true });
}

export function trackScrollDepth(percent: 50 | 90, pathname: string) {
  trackMeta("ScrollDepth", { percent, page_path: pathname }, {
    custom: true,
    onceKey: `ScrollDepth:${pathname}:${percent}`,
  });
}
