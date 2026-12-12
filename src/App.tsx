import { Suspense, lazy } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const NotePage = lazy(() => import("./pages/NotePage"));

const App = () => (
  <TooltipProvider>
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen bg-[--background]" />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/notes/:slug" element={<NotePage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </TooltipProvider>
);

export default App;
