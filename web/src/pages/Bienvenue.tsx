import { useEffect, useRef, useState } from "react";
import { DoorTitle } from "@/components/Door";
import { Link, Navigate } from "react-router-dom";
import { ArrowRight, BookOpenText, Hourglass, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { mesure } from "@/lib/mesure";
import { formatAmount, formatInterval, formatPrice } from "@/lib/billing";
import type { BillingOffer } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { LoginBackground } from "@/components/LoginBackground";
import { MarqueSignature } from "@/components/Marque";
import { StudioCard } from "@/components/Studio";
import { SHEET } from "@/features/login/parts";
import { OfferIncludes } from "@/features/billing/parts";
import { Demonstration } from "@/features/accueil/Demonstration";
import { Differences } from "@/features/accueil/Differences";

export default function Bienvenue() {
  const [offer, setOffer] = useState<BillingOffer | null | undefined>(undefined);
  const [appName, setAppName] = useState("Racontine");
  const [signupEnabled, setSignupEnabled] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .publicSettings()
      .then((s) => {
        if (!alive) return;
        setAppName(s.appName);
        setSignupEnabled(s.signupEnabled);
      })
      .catch(() => {});
    api
      .billingOffer()
      .then((o) => alive && setOffer(o))
      .catch(() => alive && setOffer(null));
    return () => {
      alive = false;
    };
  }, []);

  const vue = useRef(false);
  useEffect(() => {
    if (vue.current || !offer?.enabled) return;
    vue.current = true;
    mesure("accueil_offre_vue");
  }, [offer]);

  if (offer === null || (offer && !offer.enabled))
    return <Navigate to="/login" replace />;

  return (
    <div className="relative isolate min-h-svh overflow-hidden pt-safe pb-safe">
      <LoginBackground wide />

      <header className="absolute inset-x-0 top-0 z-10 pt-safe lg:pt-4">
        <div className="mx-auto flex h-header w-full max-w-[26rem] items-center justify-end pr-5 lg:max-w-[64rem] lg:px-10">
          <Button asChild variant="outline" size="sm" className="bg-card">
            <Link to="/login" onClick={() => mesure("accueil_connexion")}>
              Se connecter
            </Link>
          </Button>
        </div>
      </header>

      <main className="rise-enter mx-auto w-full max-w-[26rem] pt-[5.25rem] pr-5 pb-6 pl-10 lg:max-w-[64rem] lg:px-10 lg:pt-24 lg:pb-16">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-x-16 xl:gap-x-24">
          <div>
            <DoorTitle appName={appName} />
            <p className="titre-carnet mt-6 text-balance">
              La nounou écrit à la main. Vos proches lisent{" "}
              <span className="titre-accent text-primary">une histoire.</span>
            </p>
            <p className="carnet-story mt-4 max-w-[28rem] text-pretty text-foreground">
              Le soir, photographiez la page du carnet. Racontine en fait une
              journée racontée, que vous relisez avant de la partager.
            </p>
            <div className="mt-6 flex flex-col gap-2 lg:max-w-[26rem]">
              <Commencer signupEnabled={signupEnabled} />
              {signupEnabled && offer && offer.trialDays > 0 && (
                <p className="text-meta text-muted-foreground">
                  {offer.trialDays} jours gratuits, sans carte bancaire.
                </p>
              )}
            </div>
          </div>
          <div className="mt-12 lg:mt-0">
            <Demonstration />
          </div>
        </div>

        <Differences />

        <div className="mt-16 lg:mt-24 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start lg:gap-x-16 xl:gap-x-24">
          <div>
            <h2 className="titre-carnet text-balance">
              Vos souvenirs{" "}
              <span className="titre-accent text-primary">restent à vous.</span>
            </h2>
            <p className="carnet-story mt-4 max-w-[28rem] text-pretty text-foreground">
              Si vous arrêtez, le journal reste lisible et partagé. Vous pouvez
              tout télécharger, photos comprises, ou installer Racontine chez
              vous.
            </p>
            <p className="mt-4 flex max-w-[28rem] items-start gap-2 text-meta text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>
                {"Ni publicité, ni revente : Racontine est payé par les familles, pas par leurs données."}
              </span>
            </p>
          </div>
          <div className="flex flex-col">
            {offer === undefined ? (
              <OffreSquelette />
            ) : (
              <Offre offer={offer} signupEnabled={signupEnabled} />
            )}
          </div>
        </div>

        <MarqueSignature className="mt-8" />
      </main>
    </div>
  );
}

function Offre({
  offer,
  signupEnabled,
}: {
  offer: BillingOffer;
  signupEnabled: boolean;
}) {
  const { price, trialDays } = offer;

  return (
    <>
      <section className={SHEET} aria-labelledby="offre-titre">
        <div>
          <p className="surtitre text-muted-foreground">
            L’offre, il n’y en a qu’une
          </p>
          <h2
            id="offre-titre"
            className="mt-2 font-serif text-title font-semibold"
          >
            Racontine Famille
          </h2>

          <p className="mt-4 flex items-baseline gap-2">
            {price ? (
              <>
                <span
                  className="font-serif text-display font-semibold"
                  data-tabular
                >
                  {formatAmount(price)}
                </span>
                <span className="text-ui text-muted-foreground">
                  {formatInterval(price)}
                </span>
              </>
            ) : (
              <span className="text-ui text-muted-foreground">
                Le tarif n’a pas pu être récupéré à l’instant — il s’affichera
                avant tout engagement, et aucune carte n’est demandée pour
                essayer.
              </span>
            )}
          </p>
          <p className="mt-1 text-meta text-muted-foreground">
            Pour tout le foyer · sans engagement, résiliable en deux clics.
          </p>
        </div>

        {trialDays > 0 && (
          <p className="flex items-start gap-3">
            <Hourglass
              className="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 text-meta text-muted-foreground">
              <span className="block text-ui font-bold text-foreground">
                {trialDays} jours d’essai gratuit
              </span>
              Aucun prélèvement, et aucune carte bancaire à donner pour
              commencer.
            </span>
          </p>
        )}

        <OfferIncludes />

        <div className="flex flex-col gap-2">
          {signupEnabled ? (
            <>
              <Commencer signupEnabled />
              {price && (
                <p className="text-meta text-muted-foreground">
                  Ensuite {formatPrice(price)} pour continuer à ajouter des
                  journées. Le journal déjà écrit, lui, reste lisible pour
                  toujours.
                </p>
              )}
            </>
          ) : (
            <>
              <Commencer signupEnabled={false} />
              <p className="text-meta text-muted-foreground">
                {"Les inscriptions sont fermées sur cette instance : les proches invités arrivent par le lien reçu par e-mail."}
              </p>
            </>
          )}
        </div>
      </section>

      {signupEnabled && (
        <div className="mt-2 flex min-h-11 items-center">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="justify-start px-0 font-normal underline decoration-input decoration-1 underline-offset-4 hover:bg-transparent hover:decoration-foreground"
          >
            <Link to="/login" onClick={() => mesure("accueil_connexion")}>
              J’ai déjà un carnet — me connecter
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      )}

      <StudioCard className="mt-6" />
    </>
  );
}

function Commencer({ signupEnabled }: { signupEnabled: boolean }) {
  return (
    <Button asChild size="lg" className="action-width">
      <Link
        to={signupEnabled ? "/login?porte=inscription" : "/login"}
        onClick={() => mesure("accueil_commencer")}
      >
        <BookOpenText aria-hidden="true" />
        {signupEnabled ? "Commencer l’essai gratuit" : "Ouvrir mon carnet"}
      </Link>
    </Button>
  );
}

function OffreSquelette() {
  return (
    <>
      <div className={SHEET} aria-hidden="true">
        <div>
          <div className="skeleton h-3 w-32" />
          <div className="skeleton mt-3 h-6 w-48" />
          <div className="skeleton mt-4 h-9 w-36" />
          <div className="skeleton mt-3 h-3 w-52" />
        </div>
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-full" />
      </div>
      <p role="status" className="sr-only">
        On ouvre l’offre…
      </p>
    </>
  );
}
