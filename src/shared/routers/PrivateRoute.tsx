import { Suspense } from "react"

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  return <Suspense>{children}</Suspense>
}

export default PrivateRoute
