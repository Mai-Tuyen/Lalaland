import { Link, useLocation } from "react-router-dom"
import { ChevronRight, EllipsisVertical, Mail, PanelLeftClose, PanelLeftOpen, Plus, Search } from "lucide-react"
import { cn } from "cn"
import { shellUser } from "@/shared/layout/shellUser"
import { sidebarItems, type NavBadge, type NavMainItem, type NavSubItem } from "@/shared/layout/Sidebar/sidebarItems"
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/shared/components/ui/dropdown-menu"
import {
  Sidebar as SidebarRoot,
  SidebarContent,
  useSidebar,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem
} from "@/shared/components/ui/sidebar"

const badgeLabel: Record<NavBadge, string> = {
  new: "New",
  updated: "Updated",
  soon: "Soon"
}

function isPathActive(pathname: string, url: string) {
  return pathname === url || pathname.startsWith(`${url}/`)
}

function hasSubItems(item: NavMainItem): item is NavMainItem & { subItems: NavSubItem[] } {
  return "subItems" in item && Array.isArray(item.subItems)
}

function BrandMark() {
  return (
    <span className='flex size-7 shrink-0 items-center justify-center rounded-lg bg-foreground text-background'>
      <svg viewBox='0 0 16 16' aria-hidden='true' className='size-3.5' fill='currentColor'>
        <rect x='1' y='1' width='6' height='6' rx='1.5' />
        <rect x='9' y='1' width='6' height='6' rx='1.5' opacity='0.5' />
        <rect x='1' y='9' width='6' height='6' rx='1.5' opacity='0.5' />
        <rect x='9' y='9' width='6' height='6' rx='1.5' />
      </svg>
    </span>
  )
}

function NavBadgePill({ badge }: { badge: NavBadge }) {
  return (
    <SidebarMenuBadge
      className={cn(
        "h-4 min-w-0 rounded-full px-1.5 text-[10px] font-medium",
        badge === "soon" ? "bg-muted text-muted-foreground" : "bg-emerald-500/15 text-emerald-400"
      )}
    >
      {badgeLabel[badge]}
    </SidebarMenuBadge>
  )
}

function SidebarNav() {
  const { pathname } = useLocation()

  return (
    <>
      {sidebarItems.map((group) => (
        <SidebarGroup key={group.id} className='py-1'>
          {group.label ? (
            <SidebarGroupLabel className='h-7 text-[11px] font-medium tracking-wide text-muted-foreground'>
              {group.label}
            </SidebarGroupLabel>
          ) : null}
          <SidebarGroupContent>
            <SidebarMenu className='gap-0.5'>
              {group.items.map((item) =>
                hasSubItems(item) ? (
                  <SidebarParentItem key={item.id} item={item} pathname={pathname} />
                ) : (
                  <SidebarLinkItem key={item.id} item={item} pathname={pathname} />
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  )
}

function SidebarLinkItem({ item, pathname }: { item: NavMainItem & { url: string }; pathname: string }) {
  const Icon = item.icon
  const active = isPathActive(pathname, item.url)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        tooltip={item.title}
        disabled={item.disabled}
        className={cn("text-sidebar-foreground/70", item.badge && "pr-16")}
        render={
          item.disabled ? undefined : item.newTab ? (
            <a href={item.url} target='_blank' rel='noreferrer' />
          ) : (
            <Link to={item.url} />
          )
        }
      >
        {Icon ? <Icon /> : null}
        <span className='group-data-[collapsible=icon]:hidden'>{item.title}</span>
      </SidebarMenuButton>
      {item.badge ? <NavBadgePill badge={item.badge} /> : null}
    </SidebarMenuItem>
  )
}

function SidebarParentItem({ item, pathname }: { item: NavMainItem & { subItems: NavSubItem[] }; pathname: string }) {
  const Icon = item.icon
  const childActive = item.subItems.some((subItem) => isPathActive(pathname, subItem.url))

  return (
    <SidebarMenuItem>
      <Collapsible defaultOpen={childActive} className='group/collapsible'>
        <SidebarMenuButton
          tooltip={item.title}
          isActive={childActive}
          className='text-sidebar-foreground/70'
          render={<CollapsibleTrigger />}
        >
          {Icon ? <Icon /> : null}
          <span className='group-data-[collapsible=icon]:hidden'>{item.title}</span>
          <ChevronRight className='ml-auto transition-transform group-data-[collapsible=icon]:hidden group-data-[open]/collapsible:rotate-90' />
        </SidebarMenuButton>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.subItems.map((subItem) => (
              <SidebarMenuSubItem key={subItem.id}>
                <SidebarMenuSubButton
                  isActive={isPathActive(pathname, subItem.url)}
                  render={
                    subItem.newTab ? (
                      <a href={subItem.url} target='_blank' rel='noreferrer' />
                    ) : (
                      <Link to={subItem.url} />
                    )
                  }
                >
                  <span>{subItem.title}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  )
}

function SidebarCollapseButton() {
  const { state, toggleSidebar } = useSidebar()
  const isCollapsed = state === "collapsed"
  const Icon = isCollapsed ? PanelLeftOpen : PanelLeftClose
  const label = isCollapsed ? "Expand sidebar" : "Collapse sidebar"

  return (
    <Button
      type='button'
      variant='ghost'
      size='icon-sm'
      className='text-muted-foreground max-md:hidden'
      aria-label={label}
      title={label}
      onClick={toggleSidebar}
    >
      <Icon />
    </Button>
  )
}

function SuggestionCard() {
  return (
    <div className='mx-2 rounded-xl border border-sidebar-border bg-card/70 p-3 text-left group-data-[collapsible=icon]:hidden'>
      <p className='text-sm font-medium text-sidebar-foreground'>Have something in mind?</p>
      <p className='mt-1 text-xs leading-relaxed text-muted-foreground'>
        Suggest a feature or discuss custom work with me on{" "}
        <a
          href='https://x.com'
          target='_blank'
          rel='noreferrer'
          className='font-medium text-foreground underline-offset-2 hover:underline'
        >
          X
        </a>{" "}
        or by{" "}
        <a
          href={`mailto:${shellUser.email}`}
          className='font-medium text-foreground underline-offset-2 hover:underline'
        >
          email
        </a>
        .
      </p>
    </div>
  )
}

function SidebarUser() {
  return (
    <div className='flex items-center gap-2 px-2 py-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0'>
      <Avatar className='size-8 after:mix-blend-normal dark:after:mix-blend-normal'>
        <AvatarFallback className='bg-muted text-xs font-medium text-foreground'>{shellUser.initials}</AvatarFallback>
      </Avatar>
      <div className='min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden'>
        <p className='truncate text-sm font-medium text-sidebar-foreground'>{shellUser.name}</p>
        <p className='truncate text-xs text-muted-foreground'>{shellUser.email}</p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant='ghost'
              size='icon-sm'
              className='text-muted-foreground group-data-[collapsible=icon]:hidden'
              aria-label='Open account menu'
            />
          }
        >
          <EllipsisVertical />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' side='top' className='w-56'>
          <DropdownMenuGroup>
            <DropdownMenuLabel className='font-normal'>
              <span className='block text-sm font-medium text-foreground'>{shellUser.name}</span>
              <span className='block text-xs text-muted-foreground'>{shellUser.email}</span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link to='/dashboard/profile' />}>Profile</DropdownMenuItem>
          <DropdownMenuItem render={<a href={`mailto:${shellUser.email}`} />}>Email</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default function Sidebar() {
  return (
    <SidebarRoot collapsible='icon' className='border-sidebar-border/80'>
      <SidebarHeader className='gap-3 px-3 pt-3 pb-2 group-data-[collapsible=icon]:px-2'>
        <div className='flex items-center gap-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-1'>
          <BrandMark />
          <span className='flex-1 truncate text-left text-sm font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden'>
            Studio Admin
          </span>
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            className='text-muted-foreground group-data-[collapsible=icon]:hidden'
            aria-label='Search'
            onClick={() => document.getElementById("layout-search")?.focus()}
          >
            <Search />
          </Button>
          <SidebarCollapseButton />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type='button'
                variant='outline'
                className='h-9 w-full justify-between border-sidebar-border bg-background/40 px-3 font-medium text-sidebar-foreground shadow-none group-data-[collapsible=icon]:hidden hover:bg-sidebar-accent'
              />
            }
          >
            Quick Create
            <Mail className='text-muted-foreground' />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='start' className='w-(--anchor-width)'>
            <DropdownMenuItem render={<Link to='/dashboard/products' />}>
              <Plus />
              Product
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link to='/dashboard/mail' />}>
              <Mail />
              Email
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link to='/dashboard/calendar' />}>
              <Plus />
              Event
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav />
      </SidebarContent>
      <SidebarFooter className='gap-3 px-1 pb-3'>
        <SuggestionCard />
        <SidebarUser />
      </SidebarFooter>
    </SidebarRoot>
  )
}
