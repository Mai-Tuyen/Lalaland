import React, { Suspense } from "react"

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  return <Suspense>{children}</Suspense>
}

export default PublicRoute
