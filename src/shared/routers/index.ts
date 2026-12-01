import { lazy } from "react"
import type { Route } from "@/shared/type"
import { exampleRoutes } from "@/features/example/router"

export const globalRoutes: Route[] = [
  {
    key: "home",
    path: "/",
    component: lazy(() => import("@/features/home/views")),
    public: false
  },
  {
    key: "login",
    path: "/auth/login",
    component: lazy(() => import("@/features/auth/views/login")),
    public: true
  }
]

const routes = [...globalRoutes, ...exampleRoutes]

export const privateRoutes: Route[] = routes.filter((route) => !route.public)
export const publicRoutes: Route[] = routes.filter((route) => route.public)
