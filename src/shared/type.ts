import type { FunctionComponent, LazyExoticComponent } from "react"

export type Route = {
  key: string
  path: string
  component: LazyExoticComponent<FunctionComponent | React.FC>
  public: boolean
}
