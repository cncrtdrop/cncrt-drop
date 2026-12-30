import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, X, Search, ChevronLeft } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { getCart, addToCart as addToCartStorage, removeFromCart as removeFromCartStorage, clearCart } from "../lib/cart";
import { normalizeText, isEuropeCountry, extractType, extractSize, compareSizes } from "../lib/productFacets";

const CATEGORIES = [
  { id: "all", label: "Tous", description: "Toutes les pièces du catalogue, toutes catégories confondues." },
  { id: "bangers", label: "Bangers", description: "Des pièces rares, limitées, 90s, ou tout simplement qu'on adore." },
  { id: "classiques", label: "Classiques", description: "Simple et efficaces, du classique de seconde main." },
  { id: "kdo", label: "Seconds", description: "Des pièces avec des défauts, des prix qui n'en ont pas." },
];

export default function Home() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(() => {
    if (typeof window === "undefined") return "all";
    return sessionStorage.getItem("cncrt_activeCategory") || "all";
  });

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("published", true)
        .order("category", { ascending: true })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (!error) setProducts(data || []);
      setLoading(false);
    }
    fetchProducts();
  }, []);

  useEffect(() => {
    setCart(getCart());
    const handler = () => setCart(getCart());
    window.addEventListener("cncrt-cart-updated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("cncrt-cart-updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const [justAddedToast, setJustAddedToast] = useState(false);

  useEffect(() => {
    if (router.isReady && router.query.cart === "open") {
      setCartOpen(true);
      router.replace("/", undefined, { shallow: true });
    }
  }, [router.isReady, router.query.cart]);

  useEffect(() => {
    if (!justAddedToast) return;
    const t = setTimeout(() => setJustAddedToast(false), 4000);
    return () => clearTimeout(t);
  }, [justAddedToast]);

  const addToCart = (product) => {
    const { cart: newCart } = addToCartStorage(product);
    setCart(newCart);
    setJustAddedToast(true);
  };

  const removeFromCart = (index) => {
    setCart(removeFromCartStorage(index));
  };

  const openAbout = () => {
    setShowAbout(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      clearCart();
      setCart([]);
    }
  }, []);

  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);

  const [sortOption, setSortOption] = useState(() => {
    if (typeof window === "undefined") return "default";
    return sessionStorage.getItem("cncrt_sortOption") || "default";
  });
  const [filterBrand, setFilterBrand] = useState(() => {
    if (typeof window === "undefined") return "all";
    return sessionStorage.getItem("cncrt_filterBrand") || "all";
  });
  const [filterType, setFilterType] = useState(() => {
    if (typeof window === "undefined") return "all";
    return sessionStorage.getItem("cncrt_filterType") || "all";
  });
  const [filterOrigin, setFilterOrigin] = useState(() => {
    if (typeof window === "undefined") return "all";
    return sessionStorage.getItem("cncrt_filterOrigin") || "all";
  });
  const [filterSize, setFilterSize] = useState(() => {
    if (typeof window === "undefined") return "all";
    return sessionStorage.getItem("cncrt_filterSize") || "all";
  });

  // Retient l'onglet / les filtres / le tri pendant la session, pour que
  // "retour" depuis une fiche produit retombe exactement là où on était.
  useEffect(() => {
    sessionStorage.setItem("cncrt_activeCategory", activeCategory);
  }, [activeCategory]);
  useEffect(() => {
    sessionStorage.setItem("cncrt_sortOption", sortOption);
  }, [sortOption]);
  useEffect(() => {
    sessionStorage.setItem("cncrt_filterBrand", filterBrand);
  }, [filterBrand]);
  useEffect(() => {
    sessionStorage.setItem("cncrt_filterType", filterType);
  }, [filterType]);
  useEffect(() => {
    sessionStorage.setItem("cncrt_filterOrigin", filterOrigin);
  }, [filterOrigin]);
  useEffect(() => {
    sessionStorage.setItem("cncrt_filterSize", filterSize);
  }, [filterSize]);

  function applySort(list) {
    if (sortOption === "recent") {
      return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    if (sortOption === "price_asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortOption === "price_desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list; // "default" = ordre défini dans l'admin
  }

  const allBrands = [...new Set(products.map((p) => p.brand))].sort();
  const sizeLabels = new Map(); // clé normalisée -> libellé affiché (le premier rencontré)
  products.forEach((p) => {
    const s = extractSize(p.size);
    const key = normalizeText(s);
    if (key && !sizeLabels.has(key)) sizeLabels.set(key, s);
  });
  const allSizes = [...sizeLabels.values()].sort(compareSizes);

  const typeLabels = new Map(); // clé normalisée -> libellé affiché (le premier rencontré)
  products.forEach((p) => {
    const t = extractType(p.name);
    const key = normalizeText(t);
    if (key && !typeLabels.has(key)) typeLabels.set(key, t);
  });
  const allTypes = [...typeLabels.values()].sort((a, b) => a.localeCompare(b));

  const activeFacetCount = [filterBrand, filterType, filterOrigin, filterSize].filter((f) => f !== "all").length;

  const resetFacets = () => {
    setFilterBrand("all");
    setFilterType("all");
    setFilterOrigin("all");
    setFilterSize("all");
  };

  const applyFacets = (list) =>
    list.filter(
      (p) =>
        (filterBrand === "all" || p.brand === filterBrand) &&
        (filterType === "all" || normalizeText(extractType(p.name)) === normalizeText(filterType)) &&
        (filterOrigin === "all" ||
          (filterOrigin === "Europe" ? isEuropeCountry(p.origin_country) : !isEuropeCountry(p.origin_country))) &&
        (filterSize === "all" || normalizeText(extractSize(p.size)) === normalizeText(filterSize))
    );

  const filteredProducts = applySort(
    applyFacets(activeCategory === "all" ? products : products.filter((p) => p.category === activeCategory))
  );

  const searchResults = searchQuery.trim()
    ? applySort(applyFacets(products.filter((p) => normalizeText(p.brand + " " + p.name).includes(normalizeText(searchQuery)))))
    : [];

  const isSearching = searchQuery.trim().length > 0;

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const items = cart.map((item) => ({
        name: item.name,
        brand: item.brand,
        price: item.price,
        image_url: item.image_url,
        quantity: 1,
      }));
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Erreur au paiement : " + (data.error || "inconnue"));
      }
    } catch (err) {
      alert("Erreur au paiement : " + err.message);
    }
    setCheckingOut(false);
  };

  const latest = [...products]
    .filter((p) => p.image_url)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

  const selectCls =
    "font-label text-[11px] tracking-[0.1em] uppercase border border-ink bg-transparent px-3 min-h-[40px] rounded-none";

  return (
    <div>
      <Head>
        <title>CNCRT DROP — Pièces uniques, choisies à la main</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-paper text-ink font-ui">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between">
            <button
              onClick={() => {
                setShowAbout(false);
                setSearchQuery("");
                setSearchOpen(false);
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
              className="font-stencil text-[17px] sm:text-xl tracking-[0.05em]"
            >
              CNCRT DROP
            </button>
            <div className="flex items-center gap-5">
              <button
                onClick={openAbout}
                className="hidden sm:block font-label text-[11px] tracking-[0.14em] uppercase text-muted hover:text-ink"
              >
                L'esprit CNCRT
              </button>
              <button onClick={() => setSearchOpen((v) => !v)} aria-label="Rechercher" className="p-1 hover:text-lilac">
                <Search size={20} strokeWidth={1.6} />
              </button>
              <button onClick={() => setCartOpen(true)} aria-label="Ouvrir le carton" className="relative p-1 hover:text-lilac">
                <ShoppingBag size={20} strokeWidth={1.6} />
                {cart.length > 0 && (
                  <span className="absolute -top-0.5 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-lilac text-ink font-label text-[10px] flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="max-w-5xl mx-auto px-5 sm:px-8 pb-3">
              <div className="flex items-center gap-2 border border-ink px-3 min-h-[44px]">
                <Search size={16} className="text-muted" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Une marque, une pièce…"
                  className="flex-1 bg-transparent outline-none text-[15px]"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} aria-label="Effacer la recherche" className="text-muted hover:text-ink">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          )}
        </header>

        {showAbout ? (
          <AboutPage onBack={() => setShowAbout(false)} />
        ) : (
        <>
        {/* Hero : la dernière pièce, en grand */}
        {latest && !isSearching && (
          <section className="max-w-5xl mx-auto sm:px-8 sm:pt-6">
            <Link href={`/product/${latest.id}`} className="zoom-wrap block relative overflow-hidden bg-kraft">
              <div className="relative w-full aspect-[4/5] sm:aspect-[16/9]">
                <Image
                  src={latest.image_url}
                  alt={`${latest.brand} — ${latest.name}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="zoom-img object-cover"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 px-5 sm:px-8 pt-20 pb-5 sm:pb-7 bg-gradient-to-t from-ink/80 to-transparent text-paper pointer-events-none">
                <span className="font-label text-[11px] tracking-[0.16em] uppercase">Nouveau drop</span>
                <div className="mt-1.5 text-[30px] sm:text-5xl leading-[1.05] tracking-[-0.03em]">
                  {latest.brand},{" "}
                  <span className="font-serif italic tracking-[-0.01em]">{latest.name}</span>
                </div>
              </div>
              <span className="absolute right-4 top-4 bg-paper text-ink px-3.5 py-2.5 font-label text-[11px] tracking-[0.12em] uppercase">
                Voir la pièce →
              </span>
            </Link>
          </section>
        )}

        {/* Slogan */}
        {!isSearching && (
          <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-2">
            <p className="text-[22px] sm:text-3xl leading-[1.2] tracking-[-0.025em] max-w-md sm:max-w-xl">
              Pièces uniques, choisies <span className="font-serif italic">à la main.</span>
            </p>
          </section>
        )}

        {/* Catalogue */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-4 pb-14">
          {isSearching && (
            <h2 className="text-2xl tracking-[-0.025em] mb-5 pt-4">
              Résultats pour <span className="font-serif italic">« {searchQuery} »</span>
            </h2>
          )}

          {!isSearching && (
            <>
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 py-3">
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={
                        "shrink-0 min-h-[40px] px-4 border border-ink text-sm font-medium transition-colors " +
                        (isActive ? "bg-ink text-paper" : "bg-transparent text-ink hover:bg-lilac")
                      }
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-sm text-muted mt-1 mb-4">
                {CATEGORIES.find((c) => c.id === activeCategory)?.description}
              </p>
            </>
          )}

          {/* Filtres + tri */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <select value={filterBrand} onChange={(e) => setFilterBrand(e.target.value)} className={selectCls}>
              <option value="all">Marques</option>
              {allBrands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className={selectCls}>
              <option value="all">Types</option>
              {allTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select value={filterSize} onChange={(e) => setFilterSize(e.target.value)} className={selectCls}>
              <option value="all">Tailles</option>
              {allSizes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select value={filterOrigin} onChange={(e) => setFilterOrigin(e.target.value)} className={selectCls}>
              <option value="all">Origine</option>
              <option value="Europe">Fabriqué en Europe</option>
            </select>
            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} className={selectCls + " sm:ml-auto"}>
              <option value="default">Notre sélection</option>
              <option value="recent">Plus récent</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
            {activeFacetCount > 0 && (
              <button
                onClick={resetFacets}
                className="font-label text-[11px] tracking-[0.1em] uppercase underline underline-offset-4 min-h-[40px] px-1"
              >
                Effacer ({activeFacetCount})
              </button>
            )}
          </div>

          {isSearching && searchResults.length === 0 && (
            <p className="text-[15px] text-body mb-6">Aucune pièce ne correspond à « {searchQuery} ».</p>
          )}

          {!isSearching && activeFacetCount > 0 && filteredProducts.length === 0 && (
            <p className="text-[15px] text-body mb-6">Aucune pièce ne correspond à ces filtres.</p>
          )}

          {loading ? (
            <p className="font-label text-[11px] tracking-[0.14em] uppercase text-muted">Chargement…</p>
          ) : (isSearching ? searchResults : filteredProducts).length === 0 && !isSearching && activeFacetCount === 0 ? (
            <p className="text-[15px] text-body">Pas encore de pièces dans cette catégorie.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-9">
              {(isSearching ? searchResults : filteredProducts).map((p) => (
                <div key={p.id} className="flex flex-col">
                  <Link href={`/product/${p.id}`} className="zoom-wrap block">
                    <div className="relative aspect-[3/4] overflow-hidden bg-kraft">
                      {p.image_url ? (
                        <Image
                          src={p.image_url}
                          alt={`${p.brand} — ${p.name}`}
                          fill
                          sizes="(max-width: 640px) 50vw, 33vw"
                          className="zoom-img object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-label text-[10px] tracking-[0.14em] uppercase text-concrete text-center px-3">
                          Photo à venir
                        </div>
                      )}
                      {p.tag && (
                        <span className="absolute top-2 left-2 bg-paper text-ink font-label text-[10px] tracking-[0.12em] uppercase px-2 py-1">
                          {p.tag}
                        </span>
                      )}
                    </div>
                    <span className="block pt-2 font-label text-[10px] tracking-[0.14em] uppercase text-muted">
                      {p.brand} · {p.size}
                    </span>
                    <span className="block text-[14px] font-medium leading-[1.3]">{p.name}</span>
                  </Link>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-[14px] text-body">{p.price} €</span>
                    {cart.some((c) => c.id === p.id) ? (
                      <span className="font-label text-[10px] tracking-[0.12em] uppercase text-muted">Dans ton carton</span>
                    ) : (
                      <button
                        onClick={() => addToCart(p)}
                        className="font-label text-[10px] tracking-[0.12em] uppercase underline underline-offset-4 min-h-[32px] hover:text-lilac"
                      >
                        + Ajouter
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="bg-concrete text-[#d9d4c8]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 font-label text-[11px] tracking-[0.1em] uppercase leading-[1.7]">
            Livraison offerte en France métropolitaine dès 30 € d'achat
          </div>
          <div className="max-w-5xl mx-auto px-5 sm:px-8 pb-8 pt-4 border-t border-[#d9d4c8]/20 font-label text-[10px] tracking-[0.12em] uppercase flex flex-col sm:flex-row justify-between gap-3 text-[#d9d4c8]/70">
            <button onClick={openAbout} className="text-left underline underline-offset-4 hover:text-lilac w-fit">
              L'esprit CNCRT
            </button>
            <div className="flex flex-col gap-3 sm:items-end">
              <span>Paiement sécurisé via Stripe — CB, Apple Pay, Google Pay</span>
              <span className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href="/mentions-legales" className="underline underline-offset-4 hover:text-lilac">Mentions légales</Link>
                <Link href="/cgv" className="underline underline-offset-4 hover:text-lilac">CGV</Link>
                <Link href="/confidentialite" className="underline underline-offset-4 hover:text-lilac">Confidentialité</Link>
              </span>
            </div>
          </div>
        </footer>
        </>
        )}

        {/* Carton (panier) */}
        {cartOpen && (
          <div className="fixed inset-0 z-40 flex justify-end">
            <div className="absolute inset-0 bg-ink/60" onClick={() => setCartOpen(false)} />
            <div className="relative w-full max-w-sm bg-paper h-full border-l border-ink flex flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b border-line">
                <span className="text-xl tracking-[-0.02em]">
                  Ton <span className="font-serif italic">carton</span>
                </span>
                <button onClick={() => setCartOpen(false)} aria-label="Fermer" className="p-1">
                  <X size={22} strokeWidth={1.6} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
                {cart.length === 0 ? (
                  <p className="text-[15px] text-body">Ton carton est vide pour l'instant.</p>
                ) : (
                  cart.map((item, i) => (
                    <Link
                      key={i}
                      href={`/product/${item.id}`}
                      onClick={() => setCartOpen(false)}
                      className="flex items-center gap-3 border-b border-line pb-3"
                    >
                      {item.image_url && (
                        <img src={item.image_url} alt={item.name} className="w-16 h-20 object-cover bg-kraft" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-label text-[10px] tracking-[0.14em] uppercase text-muted">{item.brand} · {item.size}</div>
                        <div className="text-[14px] font-medium leading-[1.3]">{item.name}</div>
                        <div className="text-[14px] text-body mt-0.5">{item.price} €</div>
                      </div>
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFromCart(i); }}
                        aria-label="Retirer"
                        className="p-1 text-muted hover:text-ink"
                      >
                        <X size={18} />
                      </button>
                    </Link>
                  ))
                )}
              </div>

              <div className="border-t border-ink px-5 py-4">
                <p className="font-label text-[10px] tracking-[0.1em] uppercase text-muted mb-3 leading-[1.6]">
                  Livraison offerte en France métropolitaine dès 30 € d'achat
                </p>
                <div className="flex justify-between items-baseline mb-3">
                  <span className="font-label text-[11px] tracking-[0.14em] uppercase">Total</span>
                  <span className="text-2xl tracking-[-0.02em]">{total} €</span>
                </div>
                <p className="font-label text-[10px] tracking-[0.1em] uppercase text-muted mb-3 leading-[1.6]">
                  En payant, tu acceptes nos{" "}
                  <Link href="/cgv" onClick={() => setCartOpen(false)} className="underline underline-offset-4">CGV</Link>.
                </p>
                <button
                  disabled={cart.length === 0 || checkingOut}
                  onClick={handleCheckout}
                  className="btn-ink w-full min-h-[52px] font-medium text-[15px] tracking-[0.04em] disabled:opacity-40"
                >
                  {checkingOut ? "Redirection…" : "Payer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast après ajout */}
        {justAddedToast && (
          <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:w-80 z-50 bg-ink text-paper p-4">
            <p className="font-label text-[11px] tracking-[0.14em] uppercase mb-3">Dans ton carton ✓</p>
            <div className="flex gap-2">
              <button
                onClick={() => setJustAddedToast(false)}
                className="flex-1 border border-paper/40 font-label text-[10px] tracking-[0.1em] uppercase min-h-[44px]"
              >
                Continuer
              </button>
              <button
                onClick={() => {
                  setJustAddedToast(false);
                  setCartOpen(true);
                }}
                className="flex-1 bg-paper text-ink font-label text-[10px] tracking-[0.1em] uppercase min-h-[44px] hover:bg-lilac transition-colors"
              >
                Voir le carton
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AboutPage({ onBack }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <button
        onClick={onBack}
        className="flex items-center gap-1 font-label text-[11px] tracking-[0.14em] uppercase mb-8 text-muted hover:text-ink"
      >
        <ChevronLeft size={16} /> Retour au catalogue
      </button>

      <div className="font-label text-[11px] tracking-[0.16em] uppercase text-muted mb-3">Manifeste</div>

      <h1 className="text-4xl sm:text-5xl leading-[1.05] tracking-[-0.03em] mb-8 max-w-xl">
        Du neuf, <span className="font-serif italic">il y en a déjà assez.</span>
      </h1>

      <div className="flex flex-col gap-6 text-[15px] sm:text-base text-body leading-[1.65] max-w-xl">
        <p>Acheter des vêtements de seconde main c'est :</p>

        <div>
          <h2 className="font-label text-[11px] tracking-[0.14em] uppercase text-ink mb-2">Des pièces uniques</h2>
          <p>
            Retrouver des pièces uniques qui ne sont plus produites. La plupart des
            modèles proposés ne sont plus trouvables sur le marché du neuf, certaines
            pièces sont des vêtements qui ont marqué des générations, ou des collectors
            produits en faibles quantités par les marques. Quelques trésors qui
            resurgissent sous nos yeux. Une manière unique de se démarquer et d'adopter
            un style qui ne ressemble qu'à vous !
          </p>
        </div>

        <div>
          <h2 className="font-label text-[11px] tracking-[0.14em] uppercase text-ink mb-2">Un choix de bon sens</h2>
          <p>
            Sans rentrer dans une diatribe écologique moralisatrice, la production
            mondiale de vêtements est une folie. Des quantités pouvant habiller
            plusieurs générations, un gaspillage à vomir, et des conditions de
            production qui bafouent les droits humains les plus élémentaires. Acheter
            des vêtements déjà produits c'est tout simplement refuser de participer à
            ce non-sens humain et écologique. Le vêtement le plus responsable est
            celui qu'on ne produit pas.
          </p>
        </div>

        <div>
          <h2 className="font-label text-[11px] tracking-[0.14em] uppercase text-ink mb-2">Des marques accessibles</h2>
          <p>
            Des vêtements de marques à prix abordables ! Pour nos générations, porter
            des marques est important. Très important même. Soyons honnêtes. Nous
            devons travailler là-dessus, mais en attendant il faut bien nourrir nos
            ego capitalistes et narcissiques. La seconde main permet d'accéder à une
            sélection de vêtements de marque de qualité tout en les rendant
            accessibles à tous. Nos prix sont évidemment plus chers que ce que vous
            trouverez en vide-grenier ou en ressourcerie, mais nous nous efforçons
            quand même de garder des prix accessibles pour la majorité de nos pièces.
          </p>
        </div>

        <div>
          <h2 className="font-label text-[11px] tracking-[0.14em] uppercase text-ink mb-2">Les emballages chez CNCRT</h2>
          <p>
            C'est assez simple, on ne va pas s'amuser à aller acheter des cartons
            neufs (ou recyclés) qui créeront des déchets supplémentaires alors qu'on
            s'efforce de lutter contre ça niveau vêtements. Essayons de rester
            cohérents. Vos vêtements arrivent donc dans des cartons eux aussi de
            seconde main ! Et ça permet en plus de ne pas avoir de coûts
            supplémentaires ! Quelle idée incroyable.
          </p>
        </div>

        <div>
          <h2 className="font-label text-[11px] tracking-[0.14em] uppercase text-ink mb-2">Les prix</h2>
          <p>
            Sujet épineux. Qui dit vêtement de seconde main dit coût d'achat assez
            bas pour nous. Entre 50c et 5 euros pour la majorité des pièces. On se
            fait parfois plaisir quand on veut proposer une pièce vraiment unique,
            mais ça reste assez rare. Pas de grossiste ici (on vous parlera peut-être
            un jour de cette problématique) mais des vêtements chinés les dimanches
            en vide-grenier, en ressourcerie, récupérés sur Vinted etc. Vous pouvez
            donc vous aussi trouver ce genre de pièce à des prix bas. Ce n'est pas un
            secret et on vous encourage à le faire ! Notre plus-value reste de
            sélectionner ces pièces, tant au niveau du style que de la qualité. Les
            remettre en état quand on peut. C'est beaucoup de temps et d'énergie ! On
            essaie donc de naviguer entre nos prix d'achat et l'investissement qu'on
            met derrière. Les charges aussi. Ça donne les prix que vous voyez sur le
            site. On trouve ça honnête, on espère que vous aussi !
          </p>
        </div>

        <div>
          <h2 className="font-label text-[11px] tracking-[0.14em] uppercase text-ink mb-2">Les notes d'état</h2>
          <p>
            Toujours difficile, car il y a une part de subjectivité, mais ça nous
            semblait important. 10/10 correspond à un vêtement neuf, 0/10 à un
            vêtement que vous ne donneriez même pas à votre pire ennemi. 8 et 9 sont
            des vêtements sans imperfections, presque comme neufs. 5 à 7 des
            vêtements avec de légers défauts (toujours indiqués en photos) ou une
            usure plus prononcée. Des vêtements portés régulièrement mais toujours
            en bon état ! En dessous de 5, les défauts sont plus importants ou plus
            visibles. Là encore toujours spécifiés en photo ou dans la description.
            Une légère décoloration, un bouton qui manque, une couture qui commence
            à faiblir etc. Mais des vêtements qui restent portables sans soucis. Et
            pas chers en plus ! Mais s'il vous plaît, n'oubliez jamais que ce sont
            des vêtements d'occasion. Ils arrivent chez vous propres et emballés
            avec amour, mais ce n'est pas du neuf. Alors acceptons quelques légères
            imperfections.
          </p>
        </div>
      </div>
    </div>
  );
}
