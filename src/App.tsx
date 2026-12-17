import { Outlet, ScrollRestoration } from 'react-router'

/** Rahmen um alle Seiten. Merkt sich außerdem, wie weit eine Seite gescrollt war. */
export default function App() {
  return (
    <>
      <Outlet />
      <ScrollRestoration storageKey="schmackerbraeu-scroll" />
    </>
  )
}
