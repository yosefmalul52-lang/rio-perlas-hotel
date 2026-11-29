import React from "react";
import { useLocation } from "react-router-dom";
import {
  trackCtaClick,
  trackEmailClick,
  trackFormStart,
  trackPageViewAlways,
  trackPhoneClick,
  trackScrollDepth,
  trackViewAccommodation,
  trackViewContent,
  trackWhatsAppClick,
} from "../../lib/metaPixel";

const VIEW_CONTENT_PAGES: Record<string, { content_name: string; content_category: string; content_type: string }> = {
  "/rooms": { content_name: "Accommodations", content_category: "stay", content_type: "product_group" },
  "/pesach": { content_name: "Pesach 2027", content_category: "package", content_type: "product" },
  "/sukkot": { content_name: "Sukkot", content_category: "package", content_type: "product" },
  "/year-round": { content_name: "Resort", content_category: "stay", content_type: "product" },
  "/holidays": { content_name: "Holidays & Stays", content_category: "package", content_type: "product_group" },
};

function normalizePath(pathname: string) {
  if (pathname === "/" || pathname === "/welcome") return "/rio-perlas";
  return pathname;
}

function linkHref(node: HTMLAnchorElement) {
  return node.getAttribute("href") || node.href || "";
}

function isNavChrome(node: HTMLElement) {
  return Boolean(node.closest("nav") || node.closest("#top-nav"));
}

function isInquiryCta(node: HTMLElement) {
  if (isNavChrome(node)) return false;
  if (node instanceof HTMLAnchorElement) {
    try {
      const url = new URL(linkHref(node), window.location.origin);
      return url.pathname === "/contact" || url.pathname === "/plan-your-stay";
    } catch {
      return false;
    }
  }
  return node.matches(".pura-hero__cta--primary");
}

export default function MetaPixelTracker() {
  const { pathname } = useLocation();
  const path = normalizePath(pathname);
  const isFirstRoute = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRoute.current) {
      isFirstRoute.current = false;
    } else {
      trackPageViewAlways(path);
    }

    const view = VIEW_CONTENT_PAGES[path];
    if (view) trackViewContent(view);
  }, [path]);

  React.useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight;
      if (height <= 0) return;
      const seen = (window.scrollY || document.documentElement.scrollTop || 0) + window.innerHeight;
      const ratio = seen / height;
      if (ratio >= 0.5) trackScrollDepth(50, path);
      if (ratio >= 0.9) trackScrollDepth(90, path);
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    onScroll();
    const poll = window.setTimeout(onScroll, 600);
    return () => {
      window.clearTimeout(poll);
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("scroll", onScroll, true);
    };
  }, [path]);

  React.useEffect(() => {
    if (path !== "/rooms") return;

    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id.replace(/^room-/, "");
          if (!id || seen.has(id)) continue;
          seen.add(id);
          const title = entry.target.querySelector("h2")?.textContent?.trim() || id;
          trackViewAccommodation({ content_name: title, content_ids: id });
        }
      },
      { threshold: 0.45 },
    );

    const observeSections = () => {
      document.querySelectorAll<HTMLElement>("section[id^='room-']").forEach((section) => observer.observe(section));
    };

    observeSections();
    const retry = window.setTimeout(observeSections, 400);
    return () => {
      window.clearTimeout(retry);
      observer.disconnect();
    };
  }, [path]);

  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const node = target.closest("a, button");
      if (!(node instanceof HTMLElement)) return;

      if (node instanceof HTMLAnchorElement) {
        const href = linkHref(node);
        if (href.startsWith("tel:")) {
          trackPhoneClick();
          return;
        }
        if (href.startsWith("mailto:")) {
          trackEmailClick();
          return;
        }
        if (href.includes("wa.me") || href.includes("api.whatsapp.com")) {
          trackWhatsAppClick();
          return;
        }
      }

      if (isInquiryCta(node)) {
        const label = node.textContent?.trim().slice(0, 80);
        trackCtaClick(label);
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const form = target.closest("form");
      if (!form) return;
      const name = form.getAttribute("data-form") || "inquiry";
      trackFormStart(name);
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return null;
}
