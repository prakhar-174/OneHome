import { DataStateProvider, ThemeProvider } from "./components/index.js";
import { ClientCallPage } from "./pages/ClientCallPage.jsx";
import { DesignSystemPage } from "./pages/DesignSystemPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { usePathname } from "./router.jsx";

function parseClientRoute(pathname) {
  if (pathname === "/client") {
    return { matched: true, clientId: null };
  }
  const match = pathname.match(/^\/client\/([^/]+)$/);
  if (match) {
    return { matched: true, clientId: decodeURIComponent(match[1]) };
  }
  return { matched: false, clientId: null };
}

function AppRoutes() {
  const pathname = usePathname();
  if (pathname === "/design-system") {
    return <DesignSystemPage />;
  }
  const clientRoute = parseClientRoute(pathname);
  if (clientRoute.matched) {
    return <ClientCallPage clientId={clientRoute.clientId} />;
  }
  return <HomePage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <DataStateProvider>
        <AppRoutes />
      </DataStateProvider>
    </ThemeProvider>
  );
}
