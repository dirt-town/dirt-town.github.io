"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";
import { siteSkin } from "@/config/skin";
import type { InternalLink } from "@/config/types";
import { homePage } from "@/content/home";
import { moreNavSlugs } from "@/content/nav-more";
import { isFixedTemplate } from "@/lib/fixed-template/mode";
import { renderFixedDocument } from "@/lib/fixed-template/render";
import { assetPath, routePath } from "@/lib/urls";

export function FixedTemplateHeader({ links }: { links: InternalLink[] }) {
  const pathname = usePathname() || "/";
  const ref = useRef<HTMLDivElement>(null);
  // Small enhancements on top of the script-free menus: narrow screens list the More pages expanded inside the Menu panel;
  // wide screens close the More dropdown on an outside click or Escape.
  useEffect(() => {
    const root = ref.current;
    const more = root?.querySelector<HTMLDetailsElement>(".nav-more");
    if (!root || !more) return;
    const narrow = window.matchMedia("(max-width: 1023px)");
    const sync = () => { more.open = narrow.matches; };
    const close = (event: Event) => {
      if (narrow.matches || !more.open) return;
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !more.contains(event.target as Node)) more.open = false;
    };
    sync();
    narrow.addEventListener("change", sync);
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      narrow.removeEventListener("change", sync);
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [pathname]);
  if (!isFixedTemplate()) return null;
  const skin = siteSkin();
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = path === "/" ? "home" : "inner";
  const currentSlug = page === "inner" ? path.split("/").filter(Boolean).at(-1) ?? "" : "";
  const all = links
    .filter((link) => link.slug.replace(/^\/+|\/+$/g, ""))
    .map((link) => ({
      slug: link.slug.replace(/^\/+|\/+$/g, ""),
      label: link.label,
      href: routePath(link.slug),
    }));
  const nav = all.filter((link) => !moreNavSlugs.includes(link.slug));
  const moreNav = all.filter((link) => moreNavSlugs.includes(link.slug));
  const rendered = renderFixedDocument({
    skin,
    page,
    accentColorId: siteConfig.theme.accentColorId,
    gameName: siteConfig.game.name || siteConfig.shortName,
    nav,
    moreNav,
    currentSlug,
    homeHref: "/",
    logoUrl: assetPath(siteConfig.assets.logo),
    bannerUrl: page === "home" ? assetPath(siteConfig.assets.cover) : null,
    heading: page === "home" ? homePage.hero.heading : null,
    lead: page === "home" ? homePage.hero.lead : null,
  });
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: rendered.chrome }} />;
}
