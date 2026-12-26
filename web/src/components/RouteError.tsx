import { RotateCcw, TriangleAlert } from "lucide-react";

import { PageState } from "@/components/PageState";
import { Button } from "@/components/ui/button";

export function RouteError() {
  return (
    <main className="shell-width min-h-svh px-4 pt-safe pb-safe">
      <PageState
        icon={TriangleAlert}
        tone="error"
        level="h1"
        title="Cette page s’est mal ouverte"
        actions={
          <>
            <Button className="action-width" onClick={() => location.reload()}>
              <RotateCcw aria-hidden="true" />
              Recharger la page
            </Button>
            <Button asChild variant="outline" className="action-width">
              <a href="/">Revenir au journal</a>
            </Button>
          </>
        }
      >
        Les journées déjà enregistrées n’ont pas bougé. Rechargez pour reprendre.
      </PageState>
    </main>
  );
}
