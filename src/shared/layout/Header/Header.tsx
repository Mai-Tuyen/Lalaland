import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Bell, Moon, Search, Settings, Sun } from "lucide-react"
import { shellUser } from "@/shared/layout/shellUser"
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/shared/components/ui/dropdown-menu"
import { Input } from "@/shared/components/ui/input"
import { Kbd } from "@/shared/components/ui/kbd"
import { SidebarTrigger } from "@/shared/components/ui/sidebar"

export default function Header() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"))

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        document.getElementById("layout-search")?.focus()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const toggleTheme = () => {
    const nextIsDark = !document.documentElement.classList.contains("dark")
    document.documentElement.classList.toggle("dark", nextIsDark)
    setIsDark(nextIsDark)
  }

  return (
    <header className='flex h-14 shrink-0 items-center gap-3 px-4'>
      <SidebarTrigger className='text-muted-foreground md:hidden' />
      <div className='relative w-full max-w-72'>
        <Search className='pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground' />
        <Input
          id='layout-search'
          placeholder='Search'
          aria-label='Search'
          className='h-9 rounded-lg border-border/80 bg-card/40 pr-16 pl-8 shadow-none'
        />
        <div className='pointer-events-none absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-0.5'>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </div>
      </div>
      <div className='ml-auto flex items-center gap-1'>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          className='text-muted-foreground'
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={toggleTheme}
        >
          {isDark ? <Sun /> : <Moon />}
        </Button>
        <Button type='button' variant='ghost' size='icon' className='text-muted-foreground' aria-label='Notifications'>
          <Bell />
        </Button>
        <Button type='button' variant='ghost' size='icon' className='text-muted-foreground' aria-label='Settings'>
          <Settings />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button type='button' variant='ghost' size='icon' className='rounded-full' aria-label='Account' />}
          >
            <Avatar className='size-7 after:mix-blend-normal dark:after:mix-blend-normal'>
              <AvatarFallback className='bg-muted text-[11px] font-medium text-foreground'>
                {shellUser.initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-56'>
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
    </header>
  )
}
