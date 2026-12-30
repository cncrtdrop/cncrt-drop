import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { addToCart as addToCartStorage, isInCart } from "../../lib/cart";

const CATEGORIES = [
  { id: "bangers", label: "Bangers" },
  { id: "classiques", label: "Classiques" },
  { id: "kdo", label: "Seconds" },
];

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [openSection, setOpenSection] = useState("details");

  useEffect(() => {
    if (!id) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    async function fetchProduct() {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).eq("published", true).single();
      if (!error) setProduct(data);
      setLoading(false);
    }
    fetchProduct();
  }, [id]);

  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) setAdded(isInCart(product.id));
  }, [product]);

  const addToCart = () => {
    addToCartStorage(product);
    setAdded(true);
  };

  const goBack = () => (window.history.length > 1 ? router.back() : router.push("/"));

  if (loading) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center font-label text-[11px] tracking-[0.14em] uppercase text-muted">
        Chargement…
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-paper flex flex-col items-center justify-center gap-4 text-body">
        <p>Pièce introuvable.</p>
        <Link href="/" className="underline underline-offset-4">Retour au catalogue</Link>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 ? product.images : [product.image_url];
  const hasMultiple = images.length > 1;
  const next = () => setGalleryIndex((i) => (i + 1) % images.length);
  const prev = () => setGalleryIndex((i) => (i - 1 + images.length) % images.length);
  let touchStartX = 0;
  const onTouchStart = (e) => { touchStartX = e.changedTouches[0].clientX; };
  const onTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) < 40) return;
    dx < 0 ? next() : prev();
  };

  const categoryLabel = CATEGORIES.find((c) => c.id === product.category)?.label;

  const sections = [
    {
      id: "details",
      title: "Détails",
      body: [
        `État : ${product.condition}`,
        product.origin_country ? `Fabriqué en ${product.origin_country}` : null,
        `Taille : ${product.size}`,
        categoryLabel ? `Rayon : ${categoryLabel}` : null,
      ].filter(Boolean),
    },
    {
      id: "livraison",
      title: "Livraison",
      body: [
        "Offerte en France métropolitaine dès 30 € d'achat.",
        "Sinon, les frais d'expédition sont calculés à l'étape de paiement.",
      ],
    },
    {
      id: "retours",
      title: "Retours",
      body: [
        "Tu disposes de 14 jours à compter de la réception pour te rétracter.",
        "Pièce vérifiée à la main avant l'envoi. Paiement CB, Apple Pay ou Google Pay, sans frais acheteur.",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink font-ui">
      <Head>
        <title>{product.brand} — {product.name} | CNCRT DROP</title>
      </Head>

      <header className="border-b border-line">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between">
          <button onClick={goBack} className="flex items-center gap-1 font-label text-[11px] tracking-[0.14em] uppercase min-h-[32px]">
            <ChevronLeft size={14} /> Retour
          </button>
          <Link href="/" className="font-stencil text-[17px] sm:text-xl tracking-[0.05em]">CNCRT DROP</Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto sm:px-8 sm:py-8 grid sm:grid-cols-2 sm:gap-12">
        {/* Galerie */}
        <div className="min-w-0">
          <div
            className="relative aspect-[3/4] overflow-hidden bg-kraft touch-pan-y"
            onTouchStart={hasMultiple ? onTouchStart : undefined}
            onTouchEnd={hasMultiple ? onTouchEnd : undefined}
          >
            {images[galleryIndex] && (
              <Image
                src={images[galleryIndex]}
                alt={`${product.brand} — ${product.name}`}
                fill
                priority
                sizes="(max-width: 640px) 100vw, 512px"
                className="object-cover"
              />
            )}
            {product.tag && (
              <span className="absolute top-3 left-3 bg-paper text-ink font-label text-[10px] tracking-[0.12em] uppercase px-2.5 py-1.5">
                {product.tag}
              </span>
            )}
            {hasMultiple && (
              <>
                <button
                  onClick={prev}
                  aria-label="Photo précédente"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-paper text-ink w-9 h-9 flex items-center justify-center hover:bg-lilac transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={next}
                  aria-label="Photo suivante"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-paper text-ink w-9 h-9 flex items-center justify-center hover:bg-lilac transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
                <div className="absolute bottom-4 right-4 flex gap-1.5">
                  {images.map((_, i) => (
                    <span
                      key={i}
                      className={"w-1.5 h-1.5 rounded-full bg-paper " + (i === galleryIndex ? "" : "opacity-45")}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          {hasMultiple && (
            <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar px-5 sm:px-0 pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setGalleryIndex(i)}
                  aria-label={`Photo ${i + 1}`}
                  className={
                    "w-14 h-[74px] overflow-hidden relative shrink-0 border " +
                    (i === galleryIndex ? "border-ink" : "border-transparent opacity-70")
                  }
                >
                  <Image src={img} alt="" fill sizes="56px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Infos */}
        <div className="flex flex-col min-w-0">
          <div className="px-5 sm:px-0 pt-6 sm:pt-0 pb-5 flex flex-col gap-3.5">
            <div className="flex justify-between items-baseline font-label text-[11px] tracking-[0.14em] uppercase">
              <span className="text-muted">{product.brand}</span>
              <span className="flex items-center gap-2">
                <span className="w-[7px] h-[7px] rounded-full bg-lilac" />
                Pièce unique · {product.size}
              </span>
            </div>
            <h1 className="text-[32px] sm:text-4xl leading-[1.05] tracking-[-0.03em] font-normal">
              {product.name}
            </h1>
            {product.description && (
              <p className="text-[15px] leading-[1.55] text-body">{product.description}</p>
            )}
          </div>

          <div className="border-t border-line">
            {sections.map((s) => {
              const isOpen = openSection === s.id;
              return (
                <div key={s.id} className="border-b border-line">
                  <button
                    onClick={() => setOpenSection(isOpen ? "" : s.id)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[52px] flex justify-between items-center px-5 sm:px-0 text-[15px] font-medium text-left"
                  >
                    <span>{s.title}</span>
                    <span className="font-label text-base">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-0 pb-[18px] text-[14px] leading-[1.7] text-body">
                      {s.body.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Prix + bouton : collé en bas de l'écran sur mobile */}
          <div className="sticky bottom-0 sm:static bg-paper border-t border-ink sm:border-t-0 px-5 sm:px-0 py-3.5 sm:py-6 mt-auto">
            <div className="flex items-center gap-3.5">
              <span className="text-[22px] shrink-0">{product.price} €</span>
              <button
                onClick={addToCart}
                disabled={added}
                className="btn-ink flex-1 min-h-[52px] font-medium text-[15px] tracking-[0.04em]"
              >
                {added ? "Dans ton carton ✓" : "Ajouter au carton"}
              </button>
            </div>
            {added ? (
              <div className="flex gap-2 mt-2.5">
                <button
                  onClick={goBack}
                  className="flex-1 border border-ink font-label text-[10px] tracking-[0.1em] uppercase min-h-[44px] hover:bg-lilac transition-colors"
                >
                  Continuer
                </button>
                <button
                  onClick={() => router.push("/?cart=open")}
                  className="flex-1 bg-ink text-paper font-label text-[10px] tracking-[0.1em] uppercase min-h-[44px] hover:bg-lilac hover:text-ink transition-colors"
                >
                  Voir le carton
                </button>
              </div>
            ) : (
              <p className="hidden sm:block font-label text-[10px] tracking-[0.1em] uppercase text-muted mt-3">
                Taxes incluses · livraison offerte dès 30 €
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
