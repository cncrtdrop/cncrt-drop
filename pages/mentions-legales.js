import LegalPage, { Section } from "../components/LegalPage";
import { LEGAL } from "../lib/legal";

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions" accent="légales.">
      <Section title="Éditeur du site">
        <p>
          {LEGAL.brand}, exploité par {LEGAL.name}, {LEGAL.status.toLowerCase()}.
          <br />
          {LEGAL.activity}.
        </p>
        <p>
          SIREN : {LEGAL.siren} — {LEGAL.rcs}
          <br />
          Adresse : {LEGAL.address}
          <br />
          Email : <a href={`mailto:${LEGAL.email}`} className="underline underline-offset-4">{LEGAL.email}</a>
          <br />
          {LEGAL.vat}.
        </p>
        <p>Directeur de la publication : {LEGAL.name}.</p>
      </Section>

      <Section title="Hébergement">
        <p>
          Site hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com).
        </p>
      </Section>

      <Section title="Paiement">
        <p>
          Les paiements sont traités par Stripe (Stripe Payments Europe Ltd., Dublin, Irlande). {LEGAL.brand} n'a jamais
          accès à tes données de carte bancaire.
        </p>
      </Section>

      <Section title="Propriété intellectuelle">
        <p>
          Les photos, textes, illustrations et le design du site sont la propriété de {LEGAL.name}, sauf mention contraire.
          Toute reproduction sans autorisation écrite est interdite. Les marques citées appartiennent à leurs propriétaires
          et ne sont mentionnées que pour décrire les pièces vendues. {LEGAL.brand} n'est affilié à aucune de ces marques.
        </p>
      </Section>

      {LEGAL.mediator && (
        <Section title="Médiation de la consommation">
          <p>
            En cas de litige non résolu avec nous, tu peux saisir gratuitement le médiateur de la consommation :{" "}
            {LEGAL.mediator.name} ({LEGAL.mediator.url}). Tu peux aussi utiliser la plateforme européenne de règlement
            des litiges en ligne : ec.europa.eu/consumers/odr.
          </p>
        </Section>
      )}

      <Section title="Contact">
        <p>
          Pour toute question, écris à{" "}
          <a href={`mailto:${LEGAL.email}`} className="underline underline-offset-4">{LEGAL.email}</a>.
        </p>
      </Section>
    </LegalPage>
  );
}
