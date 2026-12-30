import LegalPage, { Section } from "../components/LegalPage";
import { LEGAL } from "../lib/legal";

export default function CGV() {
  return (
    <LegalPage title="Conditions générales" accent="de vente.">
      <Section title="1. Vendeur">
        <p>
          {LEGAL.brand}, exploité par {LEGAL.name}, {LEGAL.status.toLowerCase()} — SIREN {LEGAL.siren}, {LEGAL.address}.
          Email : {LEGAL.email}. Les présentes conditions s'appliquent à toute vente conclue sur ce site.
        </p>
      </Section>

      <Section title="2. Produits">
        <p>
          Nous vendons des vêtements et accessoires d'occasion. Chaque pièce est unique : une seule est disponible. L'état est
          indiqué sur chaque fiche et les défauts visibles sont signalés dans les photos ou la description. Les couleurs
          peuvent légèrement varier selon ton écran.
        </p>
      </Section>

      <Section title="3. Prix">
        <p>
          Les prix sont en euros. {LEGAL.vat}. Les frais de livraison éventuels sont affichés avant le paiement. La
          livraison est offerte en France métropolitaine dès 30 € d'achat.
        </p>
      </Section>

      <Section title="4. Commande et paiement">
        <p>
          La commande est conclue après paiement par carte bancaire, Apple Pay ou Google Pay via Stripe. Les pièces étant
          uniques, la première commande payée est servie. Si une pièce n'est finalement plus disponible, tu es averti et
          remboursé intégralement.
        </p>
      </Section>

      <Section title="5. Livraison">
        <p>
          Les commandes sont expédiées à l'adresse indiquée lors du paiement, en France métropolitaine. Sauf mention
          contraire, elles sont expédiées au plus tard 30 jours après la commande. En cas de retard, tu peux nous écrire pour
          obtenir des informations ou annuler la commande.
        </p>
      </Section>

      <Section title="6. Droit de rétractation">
        <p>
          Tu disposes de 14 jours à compter de la réception de ta commande pour te rétracter, sans avoir à te justifier. Pour
          cela, écris-nous à {LEGAL.email} en indiquant ta commande et ta volonté de te rétracter.
        </p>
        <p>
          Tu renvoies la pièce dans les 14 jours suivant ton message, dans l'état où tu l'as reçue. Les frais de retour sont à
          ta charge. Nous te remboursons au plus tard 14 jours après avoir reçu la pièce, par le moyen de paiement utilisé.
          Une pièce portée, lavée, abîmée ou dépourvue de ses étiquettes peut donner lieu à une retenue proportionnelle à sa
          dépréciation.
        </p>
      </Section>

      <Section title="7. Garanties légales">
        <p>
          Tu bénéficies de la garantie légale de conformité (articles L.217-3 et suivants du Code de la consommation) et de
          la garantie des vices cachés (articles 1641 et suivants du Code civil). Si une pièce ne correspond pas à sa
          description, écris-nous avec des photos.
        </p>
      </Section>

      <Section title="8. Litiges">
        <p>
          Ces conditions sont soumises au droit français. En cas de litige, contacte-nous d'abord à {LEGAL.email}, nous
          chercherons une solution amiable.
          {LEGAL.mediator
            ? ` Tu peux ensuite saisir gratuitement le médiateur de la consommation : ${LEGAL.mediator.name} (${LEGAL.mediator.url}).`
            : ""}{" "}
          Tu peux aussi utiliser la plateforme européenne de règlement des litiges : ec.europa.eu/consumers/odr.
        </p>
      </Section>

      <Section title="9. Données personnelles">
        <p>Le traitement de tes données est décrit dans notre politique de confidentialité.</p>
      </Section>
    </LegalPage>
  );
}
