import LegalPage, { Section } from "../components/LegalPage";
import { LEGAL } from "../lib/legal";

export default function Confidentialite() {
  return (
    <LegalPage title="Politique de" accent="confidentialité.">
      <Section title="Qui est responsable de tes données">
        <p>
          {LEGAL.name} ({LEGAL.brand}), {LEGAL.address}. Contact :{" "}
          <a href={`mailto:${LEGAL.email}`} className="underline underline-offset-4">{LEGAL.email}</a>.
        </p>
      </Section>

      <Section title="Ce que nous collectons">
        <p>
          Quand tu commandes : ton nom, ton adresse de livraison, ton adresse email et les articles achetés. Ces données
          sont saisies sur la page de paiement sécurisée de Stripe et servent uniquement à traiter, expédier et justifier ta
          commande. Nous ne collectons pas ton numéro de carte.
        </p>
        <p>
          Quand tu navigues : ton carton et tes filtres sont gardés dans la mémoire de ton navigateur, sur ton appareil. Rien
          n'est envoyé à un serveur. Nous n'utilisons ni cookie publicitaire, ni outil de suivi, ni statistiques de visites
          nominatives.
        </p>
      </Section>

      <Section title="Avec qui elles sont partagées">
        <p>
          Stripe (paiement), Supabase (base de données du catalogue), Vercel (hébergement du site) et le transporteur choisi
          pour ta livraison. Les polices du site sont chargées depuis Google Fonts : ton adresse IP est donc transmise à
          Google à ce moment-là. Certains de ces prestataires sont situés hors de l'Union européenne et s'appuient sur des
          garanties reconnues (clauses contractuelles types).
        </p>
      </Section>

      <Section title="Combien de temps">
        <p>
          Les données de commande sont conservées 10 ans, durée légale de conservation des pièces comptables. Elles ne sont
          jamais vendues.
        </p>
      </Section>

      <Section title="Tes droits">
        <p>
          Tu peux demander l'accès, la rectification ou l'effacement de tes données (dans la limite des obligations légales
          de conservation), ou t'opposer à leur traitement, en écrivant à{" "}
          <a href={`mailto:${LEGAL.email}`} className="underline underline-offset-4">{LEGAL.email}</a>. Tu peux aussi
          déposer une réclamation auprès de la CNIL (cnil.fr).
        </p>
      </Section>
    </LegalPage>
  );
}
