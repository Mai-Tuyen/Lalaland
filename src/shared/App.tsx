import NotFound from "@/shared/components/error/NotFound"
import ErrorBoundaryProvider from "@/shared/providers/ErrorBoundary"
import TanstackQueryProvider from "@/shared/providers/TanstackQueryProvider"
import { privateRoutes, publicRoutes } from "@/shared/routers"
import PrivateRoute from "@/shared/routers/PrivateRoute"
import { NuqsAdapter } from "nuqs/adapters/react-router/v7"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import AppLayout from "@/shared/layout/AppLayout"
function App() {
  // const user = getLocalStorage<User>('user')

  return (
    <BrowserRouter>
      <NuqsAdapter>
        <ErrorBoundaryProvider>
          <TanstackQueryProvider>
            <Routes>
              {/* private routes */}
              {/* <Route path='/' element={user.id ? <AppLayout /> : <Navigate to='/auth/login' />}> */}
              <Route path='/' element={<AppLayout />}>
                {privateRoutes.map((route) => {
                  return (
                    <Route
                      key={route.key}
                      path={route.path}
                      element={
                        <PrivateRoute>
                          <route.component />
                        </PrivateRoute>
                      }
                    />
                  )
                })}
              </Route>
              {/* public routes */}
              <Route>
                {publicRoutes.map((route) => {
                  return <Route key={route.key} path={route.path} element={<route.component />} />
                })}
              </Route>
              <Route path='*' element={<NotFound />} />
            </Routes>
          </TanstackQueryProvider>
        </ErrorBoundaryProvider>
      </NuqsAdapter>
    </BrowserRouter>
  )
}

export default App
