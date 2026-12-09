"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DashboardSquare01Icon,
  InboxUnreadIcon,
  UserMultipleIcon,
  GlobeIcon,
  Image01Icon,
  Album02Icon,
  ContentWritingIcon,
  ArrowDown01Icon,
  Search01Icon,
  Menu01Icon,
  Cancel01Icon,
  Home01Icon,
  File01Icon,
  PackageIcon,
  Building01Icon,
  Note01Icon,
  SearchVisualIcon,
  Settings02Icon,
  ChartUpIcon,
  Message01Icon,
} from "hugeicons-react";
import { LogoutButton } from "@/components/admin/logout-button";
import type { AdminNavGroup } from "@/lib/content/schemas";
import { cn } from "@/lib/utils";

/**
 * The main navigation, grouped by what the person is here to do rather than
 * by content type: edit the site (Manage), the asset library, the things
 * people sent in (Inbox), and the settings.
 *
 * Labels are the site's own vocabulary, not the database's — "the homepage"
 * is what the person editing it is thinking about, not "Section headings"
 * and "Home trust", and a menu written the second way is one they cannot use
 * without being taught the first.
 */
const DASHBOARD = {
  href: "/admin",
  label: "Dashboard",
  icon: DashboardSquare01Icon,
  exact: true,
};

const NAV_SECTIONS: { heading: string; links: Omit<NavLinkSpec, "badge">[] }[] = [
  {
    heading: "Manage",
    links: [
      { href: "/admin/homepage", label: "Homepage", icon: Home01Icon, exact: false },
      {
        href: "/admin/pages",
        label: "Pages",
        icon: File01Icon,
        exact: false,
        except: ["/admin/pages/gallery"],
      },
      { href: "/admin/projects", label: "Projects", icon: PackageIcon, exact: false },
      { href: "/admin/blog", label: "Blog", icon: Note01Icon, exact: false },
      { href: "/admin/partners", label: "Partners", icon: Building01Icon, exact: false },
      { href: "/admin/pages/gallery", label: "Gallery", icon: Album02Icon, exact: true },
    ],
  },
  {
    heading: "Library",
    links: [{ href: "/admin/media", label: "Media", icon: Image01Icon, exact: false }],
  },
  {
    heading: "Insights",
    links: [{ href: "/admin/traffic", label: "Traffic", icon: ChartUpIcon, exact: false }],
  },
  {
    heading: "Inbox",
    links: [
      { href: "/admin/submissions", label: "Submissions", icon: InboxUnreadIcon, exact: false },
      { href: "/admin/comments", label: "Blog comments", icon: Message01Icon, exact: false },
      { href: "/admin/users", label: "Users", icon: UserMultipleIcon, exact: false },
    ],
  },
  {
    heading: "Settings",
    links: [
      { href: "/admin/settings", label: "Site settings", icon: Settings02Icon, exact: false },
      { href: "/admin/seo", label: "SEO", icon: SearchVisualIcon, exact: false },
      { href: "/admin/content", label: "All content", icon: ContentWritingIcon, exact: true },
    ],
  },
];

/**
 * Admin navigation, built so any section is at most two clicks away.
 *
 * The content types used to sit behind an index page, which put every edit
 * three clicks out: Content, then the type, then the item. Hoisting the whole
 * tree into the sidebar removes that first hop — a collection is one click to
 * its list and two to an item, and a singleton, having exactly one item to
 * edit, skips the list and opens its editor on the first click.
 *
 * Thirty-odd types only stay navigable because they are grouped and
 * filterable, so both are load-bearing here rather than decoration.
 */
type NavLinkSpec = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact: boolean;
  /** Sub-paths a prefix link should *not* claim — Gallery lives under
   *  /admin/pages but has its own entry, so Pages shouldn't light up for it. */
  except?: string[];
  badge?: number;
};

/** One sidebar link. `exact` matters for the two roots — `/admin` and
 *  `/admin/content` both prefix-match half the panel. */
function NavLink({
  link,
  pathname,
  onClick,
}: {
  link: NavLinkSpec;
  pathname: string;
  onClick: () => void;
}) {
  const active = link.exact
    ? pathname === link.href
    : pathname.startsWith(link.href) &&
      !link.except?.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  return (
    <Link
      href={link.href}
      onClick={onClick}
      className={cn(
        "focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-brand-blue text-white"
          : "text-text-secondary hover:bg-background-secondary hover:text-text-primary"
      )}
    >
      <link.icon className="h-6.75 w-6.75" />
      <span className="flex-1">{link.label}</span>
      {link.badge ? (
        <span
          aria-label={`${link.badge} new`}
          className={cn(
            "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
            active ? "bg-white text-brand-blue" : "bg-brand-green text-text-on-green"
          )}
        >
          {link.badge > 99 ? "99+" : link.badge}
        </span>
      ) : null}
    </Link>
  );
}

export function AdminNav({
  adminName,
  contentGroups,
  unreadSubmissions = 0,
}: {
  adminName: string;
  contentGroups: AdminNavGroup[];
  unreadSubmissions?: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [unread, setUnread] = useState(unreadSubmissions);
  const onSubmissions = pathname.startsWith("/admin/submissions");

  // The panel layout persists across client-side navigation, so the count
  // handed in at first load would otherwise never move. Poll a light endpoint
  // to keep the badge honest, and re-check shortly after landing on the
  // Submissions page (whose render marks everything read).
  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const res = await fetch("/api/admin/submissions/unread-count", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (alive && typeof json.count === "number") setUnread(json.count);
      } catch {
        // offline / transient — keep the last known count
      }
    };
    const delay = pathname.startsWith("/admin/submissions") ? 1500 : 0;
    const first = setTimeout(check, delay);
    const interval = setInterval(check, 45000);
    return () => {
      alive = false;
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [pathname]);

  // While the admin is on the Submissions page the list is, by definition,
  // read — don't flash the old count until the poll catches up.
  const badgeCount = onSubmissions ? 0 : unread;
  const navSections = NAV_SECTIONS.map((section) => ({
    ...section,
    links: section.links.map((link) =>
      link.href === "/admin/submissions" ? { ...link, badge: badgeCount } : link
    ),
  }));

  // `/admin/content/<type>` and everything nested under it.
  const activeType = pathname.startsWith("/admin/content/")
    ? pathname.split("/")[3] ?? null
    : null;

  // Every link closes the drawer, which on a phone is otherwise left parked
  // over the page it just navigated to. Done on the click rather than as an
  // effect watching `pathname`: the click is the event, and reacting to the
  // route afterwards is the cascading-render pattern React now warns about.
  const close = () => setOpen(false);

  const q = query.trim().toLowerCase();
  const groups = useMemo(() => {
    if (!q) return contentGroups;
    return contentGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.label.toLowerCase().includes(q) ||
            i.singular.toLowerCase().includes(q) ||
            i.type.includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [contentGroups, q]);

  /** True when the type currently being edited lives in this group, so the
   *  tree opens onto where you are rather than shut. */
  function groupHasActive(group: string): boolean {
    if (!activeType) return false;
    const found = contentGroups.find((g) => g.group === group);
    return Boolean(found?.items.some((i) => i.type === activeType));
  }

  function groupIsOpen(group: string): boolean {
    // A filtered tree is already short, and collapsing it would hide the hits.
    if (q) return true;
    const manual = toggled[group];
    if (manual !== undefined) return manual;
    /* Collapsed by default, except for the group being edited.
       This tree used to be the only way to reach anything, so it stayed
       open — thirty-odd rows above the fold, but better than an extra click
       on every edit. The links above it now cover the same ground in the
       site's own vocabulary, so the tree is the fallback rather than the
       route, and leaving it expanded only pushes the things people actually
       click below the fold. Expanding stays a per-group preference. */
    return groupHasActive(group);
  }

  return (
    <>
      {/* Mobile bar. The old nav scrolled horizontally, which a thirty-item
          tree cannot do legibly, so small screens get a drawer instead. */}
      <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-nav-panel"
          className="focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-border text-text-secondary"
        >
          {open ? <Cancel01Icon className="h-6 w-6" /> : <Menu01Icon className="h-6 w-6" />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue text-sm font-bold text-white">
          KD
          {badgeCount > 0 && !open && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-green px-1 text-[10px] font-bold text-text-on-green">
              {badgeCount > 99 ? "99+" : badgeCount}
            </span>
          )}
        </span>
        <p className="truncate text-sm font-semibold text-text-primary">KodeDristi admin</p>
      </div>

      <aside
        id="admin-nav-panel"
        className={cn(
          "w-full flex-col border-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-72 lg:shrink-0 lg:border-r",
          open ? "flex border-b" : "hidden"
        )}
      >
        <div className="hidden items-center gap-3 px-5 py-5 lg:flex">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue text-sm font-bold text-white">
            KD
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text-primary">KodeDristi</p>
            <p className="truncate text-xs text-text-muted">{adminName}</p>
          </div>
        </div>

        {/* One scroll region for links, filter and tree together, so the
            footer stays pinned however long the tree gets. */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-4 pt-3 lg:pt-0">
          <nav className="flex flex-col gap-1">
            <NavLink link={DASHBOARD} pathname={pathname} onClick={close} />
          </nav>

          {navSections.map((section) => (
            <nav key={section.heading} className="flex flex-col gap-1 border-t border-border pt-3">
              <p className="px-3 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                {section.heading}
              </p>
              {section.links.map((link) => (
                <NavLink key={link.href} link={link} pathname={pathname} onClick={close} />
              ))}
            </nav>
          ))}

          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Every content type
            </p>
            <div className="relative">
              <Search01Icon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a section..."
                aria-label="Filter content sections"
                className="focus-ring w-full rounded-xl border-[0.5px] border-border bg-background py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus-visible:border-brand-blue"
              />
            </div>

            {groups.length === 0 && (
              <p className="px-3 py-4 text-sm text-text-muted">No section matches that.</p>
            )}

            {groups.map((g) => {
              const expanded = groupIsOpen(g.group);
              return (
                <div key={g.group} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => setToggled((prev) => ({ ...prev, [g.group]: !expanded }))}
                    aria-expanded={expanded}
                    className="focus-ring flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-text-muted transition-colors hover:text-text-secondary"
                  >
                    {g.group}
                    <ArrowDown01Icon
                      className={cn(
                        "h-5 w-5 transition-transform duration-micro",
                        !expanded && "-rotate-90"
                      )}
                    />
                  </button>

                  {expanded && (
                    <ul className="flex flex-col">
                      {g.items.map((item) => {
                        const active = item.type === activeType;
                        return (
                          <li key={item.type}>
                            <Link
                              href={`/admin/content/${item.type}`}
                              onClick={close}
                              className={cn(
                                "focus-ring flex items-center justify-between gap-2 rounded-lg py-2 pl-3 pr-2.5 text-sm transition-colors",
                                active
                                  ? "bg-brand-blue-light font-semibold text-link"
                                  : "text-text-secondary hover:bg-background-secondary hover:text-text-primary"
                              )}
                            >
                              <span className="truncate">{item.label}</span>
                              {/* Marks the types that open straight into an
                                  editor, so the one-click ones read as such
                                  before you click them. */}
                              {item.isSingleton && (
                                <span
                                  title="Opens straight into its editor"
                                  className="shrink-0 rounded-full bg-background-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-text-muted"
                                >
                                  1
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-1.5 border-t border-border p-3">
          <Link
            href="/"
            onClick={close}
            className="focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-background-secondary hover:text-text-primary"
          >
            <GlobeIcon className="h-6.75 w-6.75" /> View site
          </Link>
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}
