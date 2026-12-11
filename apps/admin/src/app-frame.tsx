import type { ReactNode } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Building2Icon,
  InboxIcon,
  PaletteIcon,
  RouteIcon,
  TruckIcon,
  UserRoundIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// An item without a route shows as not ready yet.
type NavItem = { label: string; icon: LucideIcon; to?: string };

const nav: { label?: string; items: NavItem[] }[] = [
  {
    items: [
      { label: "受注", icon: InboxIcon },
      { label: "配車", icon: RouteIcon },
    ],
  },
  {
    label: "登録",
    items: [
      { label: "荷主", icon: Building2Icon, to: "/shippers" },
      { label: "ドライバー", icon: UserRoundIcon, to: "/drivers" },
      { label: "車両", icon: TruckIcon, to: "/vehicles" },
    ],
  },
  { label: "会計", items: [{ label: "支払い", icon: WalletIcon, to: "/payouts" }] },
];

const devNav: NavItem[] = import.meta.env.DEV ? [{ label: "見本帳", icon: PaletteIcon, to: "/styleguide" }] : [];

function usePathname() {
  return useRouterState({ select: (state) => state.location.pathname });
}

function isCurrent(item: NavItem, pathname: string) {
  return item.to !== undefined && (pathname === item.to || pathname.startsWith(`${item.to}/`));
}

export function AppFrame() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="h-svh min-w-0">
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
      <Toaster />
    </TooltipProvider>
  );
}

function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-12 flex-row items-center justify-between py-0 pr-2 pl-4 group-data-[collapsible=icon]:px-3">
        <span className="truncate font-semibold group-data-[collapsible=icon]:hidden">配送管理</span>
        <Tooltip>
          <TooltipTrigger render={<SidebarTrigger className="text-gray-500" />} />
          <TooltipContent side="right">
            サイドバーを切り替える
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>B</Kbd>
            </KbdGroup>
          </TooltipContent>
        </Tooltip>
      </SidebarHeader>
      <SidebarContent>
        {nav.map((group, i) => (
          <SidebarGroup key={i}>
            {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
            <NavMenu items={group.items} />
          </SidebarGroup>
        ))}
      </SidebarContent>
      {devNav.length > 0 && (
        <SidebarFooter>
          <NavMenu items={devNav} />
        </SidebarFooter>
      )}
    </Sidebar>
  );
}

function NavMenu({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.label}>
          {item.to ? (
            <SidebarMenuButton render={<Link to={item.to} />} isActive={isCurrent(item, pathname)} tooltip={item.label}>
              <item.icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          ) : (
            <>
              <SidebarMenuButton disabled>
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
              <SidebarMenuBadge className="text-11 font-normal text-gray-400">準備中</SidebarMenuBadge>
            </>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

// One screen in the frame: the 48px top bar, then the content scrolling
// under it. The title defaults to the current item in the left nav.
export function Screen({
  title,
  date,
  actions,
  children,
}: {
  title?: string;
  date?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const current = [...nav.flatMap((group) => group.items), ...devNav].find((item) => isCurrent(item, pathname));
  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-4 border-b pr-3 pl-4">
        <h1 className="text-14 font-semibold">{title ?? current?.label}</h1>
        {date}
        {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
      </header>
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </>
  );
}
