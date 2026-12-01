import type { Route } from "@/shared/type"
import { lazy } from "react"

export const exampleRoutes: Route[] = [
  {
    key: "example",
    path: "/example",
    component: lazy(() => import("@/features/example/views")),
    public: false
  }
]
