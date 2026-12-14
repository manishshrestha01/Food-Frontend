import { useEffect, useRef, useState } from "react";
import Navbar from "../../global/components/navbar/Navbar";
import Footer from "../../global/components/navbar/Footer";
import { useSelector } from "react-redux";

const FALLBACK_IMG =
   "https://images.unsplash.com/photo-1542291026-7eec264c27ff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHw1fHxzbmVha2Vyc3xlbnwwfDB8fHwxNzEyMjIzNDAyfDA&ixlib=rb-4.0.3&q=80&w=1080";

const ITEMS = [
   {
      id: "field-high",
      name: "Field High",
      variant: "Stone · US 9",
      image: "https://readymadeui.com/images/product10.webp",
      price: 148,
      max: 6,
      qty: 1,
   },
   {
      id: "arlo",
      name: "Arlo sunglasses",
      variant: "Tortoise · Polarised",
      image: "https://readymadeui.com/images/sunglass1.webp",
      price: 85,
      max: 3,
      low: true,
      qty: 1,
   },
   {
      id: "canvas-low",
      name: "Canvas Low",
      variant: "Black · US 9",
      image: "https://readymadeui.com/images/product14.webp",
      price: 68,
      max: 8,
      qty: 1,
   },
];

// Delivery is free from $325 after discounts, otherwise $9.95; tax is estimated
// at 8% until the address is known; WELCOME10 takes 10% off.
const THRESHOLD = 325;
const DELIVERY = 9.95;
const RATE = 0.08;
const CODES = { WELCOME10: 0.1 };
const money = (n) => `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const round = (n) => Math.round(n * 100) / 100;

function normalizeCartItem(raw, index) {
   const isApiProduct = Boolean(raw?._id || raw?.productName || raw?.productPrice !== undefined);
   const rawId = raw?._id ?? raw?.id ?? `item-${index}`;
   const name = raw?.productName ?? raw?.name ?? "Untitled item";
   const numericPrice = Number(raw?.productPrice ?? raw?.price ?? 0);
   const maxStock = Math.max(1, Number(raw?.productQuantity ?? raw?.max ?? 10) || 10);
   const initialQty = Math.min(maxStock, Math.max(1, Number(raw?.qty ?? raw?.quantity ?? 1) || 1));
   const imgSrc = raw?.productImage ?? raw?.image ?? FALLBACK_IMG;
   const safeImg = imgSrc?.toLowerCase?.().endsWith(".pdf") ? FALLBACK_IMG : imgSrc || FALLBACK_IMG;
   const statusLabel = raw?.productStatus
      ? String(raw.productStatus)
      : raw?.variant ?? (isApiProduct ? "Standard" : "");

   return {
      id: String(rawId),
      name,
      variant: statusLabel,
      image: safeImg,
      price: Number.isFinite(numericPrice) ? numericPrice : 0,
      max: maxStock,
      low: Boolean(raw?.low) || maxStock <= 3,
      qty: initialQty,
      removed: Boolean(raw?.removed),
   };
}

export default function CartPageWithSummary() {
   const reduxCart = useSelector((state) => state.cart);
   const reduxItems = Array.isArray(reduxCart)
      ? reduxCart
      : Array.isArray(reduxCart?.items)
        ? reduxCart.items
        : [];

   const [lines, setLines] = useState(() =>
      reduxItems.length > 0 ? reduxItems.map(normalizeCartItem) : ITEMS
   );
   const [typed, setTyped] = useState({});
   const [message, setMessage] = useState("");
   const refs = useRef({});
   const focusNext = useRef(null);

   // Sync newly added Redux items into local cart lines while keeping existing quantities/removed state
   useEffect(() => {
      if (reduxItems.length === 0) return;

      setLines((prevLines) => {
         const prevMap = new Map(prevLines.map((item) => [item.id, item]));
         return reduxItems.map((raw, idx) => {
            const normalized = normalizeCartItem(raw, idx);
            const existing = prevMap.get(normalized.id);
            if (!existing) return normalized;

            const nextQty = Math.min(
               normalized.max,
               Math.max(1, Number(raw?.qty ?? raw?.quantity ?? existing.qty) || existing.qty)
            );
            return {
               ...normalized,
               qty: nextQty,
               removed: existing.removed,
            };
         });
      });
   }, [reduxItems]);

   useEffect(() => {
      if (focusNext.current) refs.current[focusNext.current]?.focus();
      focusNext.current = null;
   });

   const live = lines.filter((p) => !p.removed && p.inCart !== false);
   const qtyOf = (p) => p.qty;
   const unitOf = (p) => p.price;
   const change = (p, values, from = lines) =>
      from.map((l) => (l.id === p.id ? { ...l, ...values } : l));

   const totalsOf = (from, promo = applied) => {
      const kept = from.filter((p) => !p.removed);
      const count = kept.reduce((n, p) => n + p.qty, 0);
      const subtotal = round(kept.reduce((sum, p) => sum + unitOf(p) * p.qty, 0));
      const discount = promo ? round(subtotal * CODES[promo]) : 0;
      const delivery = count === 0 || subtotal - discount >= THRESHOLD ? 0 : DELIVERY;
      const tax = round((subtotal - discount) * RATE);
      return {
         count,
         subtotal,
         discount,
         delivery,
         tax,
         total: round(subtotal - discount + delivery + tax),
      };
   };

   const [promoOpen, setPromoOpen] = useState(false);
   const [code, setCode] = useState("");
   const [applying, setApplying] = useState(false);
   const [applied, setApplied] = useState(null);
   const [promoError, setPromoError] = useState("");
   const timer = useRef(null);
   useEffect(() => () => clearTimeout(timer.current), []);

   const setQty = (p, wanted) => {
      const q = Math.min(p.max, Math.max(1, Math.floor(wanted) || 1));
      const next = change(p, { qty: q });
      setLines(next);
      setTyped({ ...typed, [p.id]: undefined });
      const total = money(totalsOf(next).total);
      setMessage(
         wanted > p.max
            ? `Only ${p.max} of ${p.name} in stock. Total ${total}.`
            : `${p.name}, quantity ${q}. Total ${total}.`
      );
      return q;
   };

   const step = (p, by) => {
      const q = setQty(p, p.qty + by);
      if (q <= 1 || q >= p.max) focusNext.current = `qty:${p.id}`;
   };

   const type = (p, value) => {
      setTyped({ ...typed, [p.id]: value });
      const q = Number(value);
      if (Number.isInteger(q) && q >= 1 && q <= p.max) {
         setLines(change(p, { qty: q }));
      }
   };

   const remove = (p) => {
      const next = change(p, { removed: true });
      setLines(next);
      setMessage(`${p.name} removed. Total ${money(totalsOf(next).total)}.`);
      focusNext.current = `undo:${p.id}`;
   };

   const restore = (p) => {
      const next = change(p, { removed: false });
      setLines(next);
      setMessage(`${p.name} is back. Total ${money(totalsOf(next).total)}.`);
      focusNext.current = `remove:${p.id}`;
   };

   useEffect(() => {
      document.documentElement.classList.add("max-lg:scroll-pb-24");
      return () => document.documentElement.classList.remove("max-lg:scroll-pb-24");
   }, []);

   const togglePromo = () => {
      setPromoOpen(!promoOpen);
      if (!promoOpen) focusNext.current = "promo";
   };

   const typeCode = (value) => {
      setCode(value);
      setPromoError("");
   };

   const applyPromo = (event) => {
      event.preventDefault();
      if (applying) return;
      const entered = code.trim().toUpperCase();
      if (!entered) {
         setPromoError("Enter a promo code.");
         focusNext.current = "promo";
         return;
      }
      setApplying(true);
      timer.current = setTimeout(() => {
         setApplying(false);
         if (!(entered in CODES)) {
            setPromoError(`${entered} isn't a valid code. Check it and try again.`);
            focusNext.current = "promo";
            return;
         }
         setApplied(entered);
         setMessage(`${entered} applied. Total ${money(totalsOf(lines, entered).total)}.`);
         focusNext.current = "unpromo";
      }, 700);
   };

   const removePromo = () => {
      setApplied(null);
      setCode("");
      setPromoOpen(false);
      setMessage(`Promo code removed. Total ${money(totalsOf(lines, null).total)}.`);
      focusNext.current = "toggle";
   };

   const totals = totalsOf(lines);
   const away = round(THRESHOLD - (totals.subtotal - totals.discount));
   const progress = Math.min(
      100,
      Math.max(0, Math.round(((totals.subtotal - totals.discount) / THRESHOLD) * 100))
   );

   return (
      <>
         <Navbar />
         <div id="cart-page" className="px-4 pt-10 pb-28 md:px-8 md:pt-16 lg:pb-16">
            <div className="mx-auto max-w-7xl">
               <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <div>
                     <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-neutral-50">
                        Your bag
                     </h1>
                     <p id="cart-page-count" className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                        {totals.count === 1 ? "1 item" : `${totals.count} items`}
                     </p>
                  </div>
                  <a
                     href="/products"
                     className="group/back inline-flex items-center gap-1.5 rounded-sm text-sm font-medium whitespace-nowrap text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50"
                  >
                     <svg
                        className="size-4 shrink-0 transition-transform duration-200 group-hover/back:-translate-x-0.5 motion-reduce:transition-none"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                     >
                        <path d="m12 19-7-7 7-7" />
                        <path d="M19 12H5" />
                     </svg>
                     Continue shopping
                  </a>
               </div>

               <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-x-16">
                  <section aria-labelledby="cart-page-items-title">
                     <h2 id="cart-page-items-title" className="sr-only">
                        Items in your bag
                     </h2>
                     <div className="rounded-xl bg-neutral-100 p-4 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                        <p
                           id="cart-page-meter-short"
                           hidden={away <= 0}
                           className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-400"
                        >
                           <svg
                              className="mt-0.5 size-4 shrink-0 text-neutral-950 dark:text-neutral-50"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                           >
                              <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
                              <path d="M15 18H9" />
                              <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
                              <circle cx="17" cy="18" r="2" />
                              <circle cx="7" cy="18" r="2" />
                           </svg>
                           <span>
                              You&apos;re{" "}
                              <span
                                 id="cart-page-meter-away"
                                 className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50"
                              >
                                 {money(away)}
                              </span>{" "}
                              away from free delivery.
                           </span>
                        </p>
                        <p
                           id="cart-page-meter-done"
                           hidden={away > 0}
                           className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-400"
                        >
                           <svg
                              className="mt-0.5 size-4 shrink-0 text-neutral-950 dark:text-neutral-50"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                           >
                              <circle cx="12" cy="12" r="10" />
                              <path d="m16 9-5.5 5.5L8 12" />
                           </svg>
                           <span>Your order ships free.</span>
                        </p>
                        <div
                           role="progressbar"
                           aria-label="Progress to free delivery"
                           aria-valuemin="0"
                           aria-valuemax="100"
                           aria-valuenow={progress}
                           className="mt-3 h-1.5 overflow-hidden rounded-full bg-white dark:bg-neutral-800"
                        >
                           <div
                              id="cart-page-meter-fill"
                              style={{ width: `${progress}%` }}
                              className="h-full rounded-full bg-zinc-950 transition-[width] duration-300 ease-out motion-reduce:transition-none dark:bg-zinc-50"
                           />
                        </div>
                     </div>

                     <ul className="mt-2 flex flex-col">
                        {lines.map((p) => (
                           <li
                              key={p.id}
                              data-line={p.id}
                              data-price={p.price}
                              data-name={p.name}
                              className="border-t border-neutral-200 py-6 first:border-t-0 dark:border-neutral-800"
                           >
                              <div data-body="" hidden={!!p.removed} className="flex gap-4 sm:gap-6">
                                 <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100 p-2 sm:size-24 dark:bg-neutral-800">
                                    <img
                                       src={p.image}
                                       alt={p.name}
                                       onError={(e) => {
                                          e.currentTarget.src = FALLBACK_IMG;
                                       }}
                                       className="size-full object-contain"
                                    />
                                 </div>
                                 <div className="grid min-w-0 grow grid-cols-[minmax(0,1fr)_auto] content-start gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto_6.5rem]">
                                    <div className="min-w-0">
                                       <h3 className="text-sm font-medium text-neutral-950 sm:text-base dark:text-neutral-50">
                                          <a
                                             href="#"
                                             className="-my-0.5 inline-block rounded-sm py-0.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:focus-visible:outline-zinc-50"
                                          >
                                             {p.name}
                                          </a>
                                       </h3>
                                       {p.variant && (
                                          <p className="mt-1 text-sm text-neutral-600 capitalize dark:text-neutral-400">
                                             {p.variant}
                                          </p>
                                       )}
                                       {p.low ? (
                                          <p className="mt-2 flex items-center gap-1.5 text-[13px] text-neutral-600 dark:text-neutral-400">
                                             <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-500" />
                                             <span className="font-medium text-amber-800 dark:text-amber-400">
                                                Only {p.max} left
                                             </span>
                                          </p>
                                       ) : (
                                          <p className="mt-2 flex items-center gap-1.5 text-[13px] text-neutral-600 dark:text-neutral-400">
                                             <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-green-500" />
                                             <span className="font-medium text-green-700 dark:text-green-400">
                                                In stock
                                             </span>
                                          </p>
                                       )}
                                    </div>

                                    <div className="text-right sm:col-start-3 sm:row-start-1">
                                       <p
                                          data-line-total=""
                                          className="text-sm font-medium text-neutral-950 tabular-nums sm:text-base dark:text-neutral-50"
                                       >
                                          {money(unitOf(p) * qtyOf(p))}
                                       </p>
                                       <p
                                          data-each=""
                                          hidden={qtyOf(p) === 1}
                                          className="mt-0.5 text-[13px] text-neutral-600 tabular-nums dark:text-neutral-400"
                                       >
                                          {money(unitOf(p))} each
                                       </p>
                                    </div>

                                    <div className="col-span-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2.5">
                                       <div className="flex h-9 w-28 shrink-0 items-center rounded-lg bg-neutral-100 outline-1 -outline-offset-1 outline-neutral-200 has-[input:focus]:outline-2 has-[input:focus]:-outline-offset-2 has-[input:focus]:outline-zinc-950 dark:bg-neutral-900 dark:outline-neutral-700 dark:has-[input:focus]:outline-zinc-50">
                                          <button
                                             type="button"
                                             data-step="-1"
                                             aria-label={`Decrease quantity of ${p.name}`}
                                             disabled={qtyOf(p) <= 1}
                                             onClick={() => step(p, -1)}
                                             className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-neutral-600 motion-reduce:transition-none dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50 dark:disabled:hover:text-neutral-400"
                                          >
                                             <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <path d="M5 12h14" />
                                             </svg>
                                          </button>
                                          <label htmlFor={`cart-page-qty-${p.id}`} className="sr-only">
                                             Quantity of {p.name}
                                          </label>
                                          <input
                                             id={`cart-page-qty-${p.id}`}
                                             data-qty=""
                                             type="number"
                                             inputMode="numeric"
                                             min="1"
                                             max={p.max}
                                             step="1"
                                             value={typed[p.id] ?? p.qty}
                                             ref={(el) => (refs.current[`qty:${p.id}`] = el)}
                                             onChange={(event) => type(p, event.target.value)}
                                             onBlur={() =>
                                                typed[p.id] !== undefined &&
                                                setQty(p, Number(typed[p.id]))
                                             }
                                             className="w-0 min-w-0 flex-1 [appearance:textfield] bg-transparent text-center text-sm font-medium text-neutral-950 tabular-nums outline-hidden dark:text-neutral-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                          />
                                          <button
                                             type="button"
                                             data-step="1"
                                             aria-label={`Increase quantity of ${p.name}`}
                                             disabled={qtyOf(p) >= p.max}
                                             onClick={() => step(p, 1)}
                                             className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-neutral-600 motion-reduce:transition-none dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50 dark:disabled:hover:text-neutral-400"
                                          >
                                             <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <path d="M5 12h14" />
                                                <path d="M12 5v14" />
                                             </svg>
                                          </button>
                                       </div>
                                       <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2 sm:ml-0">
                                          <button
                                             type="button"
                                             data-remove=""
                                             ref={(el) => (refs.current[`remove:${p.id}`] = el)}
                                             onClick={() => remove(p)}
                                             className="cursor-pointer rounded-sm text-sm font-medium whitespace-nowrap text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50"
                                          >
                                             Remove<span className="sr-only"> {p.name}</span>
                                          </button>
                                       </div>
                                    </div>
                                 </div>
                              </div>

                              <div
                                 data-gone=""
                                 hidden={!p.removed}
                                 className="flex items-center justify-between gap-4 rounded-xl bg-neutral-100 py-2.5 pr-2.5 pl-4 dark:bg-neutral-900"
                              >
                                 <p className="min-w-0 text-sm text-neutral-600 dark:text-neutral-400">
                                    <span className="font-medium text-neutral-950 dark:text-neutral-50">
                                       {p.name}
                                    </span>{" "}
                                    was removed from your bag.
                                 </p>
                                 <button
                                    type="button"
                                    data-undo=""
                                    ref={(el) => (refs.current[`undo:${p.id}`] = el)}
                                    onClick={() => restore(p)}
                                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-white px-3 text-[13px] font-medium whitespace-nowrap text-neutral-950 shadow-xs ring-1 ring-neutral-950/10 transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px motion-reduce:transition-none dark:bg-neutral-800 dark:text-neutral-50 dark:ring-neutral-700 dark:hover:bg-neutral-700 dark:focus-visible:outline-zinc-50"
                                 >
                                    <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                       <path d="M9 14 4 9l5-5" />
                                       <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
                                    </svg>
                                    Undo<span className="sr-only"> removing {p.name}</span>
                                 </button>
                              </div>
                           </li>
                        ))}
                     </ul>

                     <div
                        id="cart-page-empty"
                        hidden={live.length > 0}
                        className="mt-2 rounded-xl border border-dashed border-neutral-300 px-6 py-10 text-center dark:border-neutral-700"
                     >
                        <p className="text-base font-semibold text-neutral-950 dark:text-neutral-50">
                           Your bag is empty
                        </p>
                        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                           Items you add will show up here.
                        </p>
                        <a
                           href="/products"
                           className="mt-4 inline-block rounded-sm text-sm font-medium text-zinc-950 underline decoration-zinc-950/30 underline-offset-4 transition-colors duration-150 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-zinc-50 dark:decoration-zinc-50/30 dark:focus-visible:outline-zinc-50"
                        >
                           Continue shopping
                        </a>
                     </div>
                  </section>

                  <aside
                     aria-labelledby="cart-page-summary-title"
                     className="rounded-3xl bg-neutral-100 p-6 md:max-lg:ml-auto md:max-lg:w-full md:max-lg:max-w-md lg:sticky lg:top-6 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800"
                  >
                     <h2
                        id="cart-page-summary-title"
                        className="text-base font-semibold text-neutral-950 dark:text-neutral-50"
                     >
                        Order summary
                     </h2>
                     <dl className="mt-5 space-y-3 text-sm">
                        <div className="flex justify-between gap-4">
                           <dt className="text-neutral-600 dark:text-neutral-400">Subtotal</dt>
                           <dd id="cart-page-subtotal" className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">
                              {money(totals.subtotal)}
                           </dd>
                        </div>
                        <div id="cart-page-discount-row" hidden={!applied} className="flex justify-between gap-4">
                           <dt className="text-neutral-600 dark:text-neutral-400">Promo discount</dt>
                           <dd id="cart-page-discount" className="font-medium text-green-800 tabular-nums dark:text-green-400">
                              −{money(totals.discount)}
                           </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                           <dt className="text-neutral-600 dark:text-neutral-400">Delivery</dt>
                           <dd id="cart-page-delivery" className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">
                              {totals.count === 0 ? "—" : totals.delivery ? money(totals.delivery) : "Free"}
                           </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                           <dt className="text-neutral-600 dark:text-neutral-400">Estimated tax</dt>
                           <dd id="cart-page-tax" className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">
                              {money(totals.tax)}
                           </dd>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-neutral-950/10 pt-3 text-base dark:border-neutral-800">
                           <dt className="font-semibold text-neutral-950 dark:text-neutral-50">Total</dt>
                           <dd id="cart-page-total" className="font-semibold text-neutral-950 tabular-nums dark:text-neutral-50">
                              {money(totals.total)}
                           </dd>
                        </div>
                     </dl>

                     <div className="mt-5 border-t border-neutral-950/10 pt-5 dark:border-neutral-800">
                        <button
                           type="button"
                           id="cart-page-promo-toggle"
                           hidden={!!applied}
                           aria-controls="cart-page-promo-form"
                           aria-expanded={promoOpen ? "true" : "false"}
                           ref={(el) => (refs.current.toggle = el)}
                           onClick={togglePromo}
                           className="group/promo flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm text-sm font-medium text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-neutral-50 dark:focus-visible:outline-zinc-50"
                        >
                           Add a promo code
                           <svg
                              className="size-4 shrink-0 text-neutral-600 transition-transform duration-200 group-aria-expanded/promo:rotate-180 motion-reduce:transition-none dark:text-neutral-400"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                           >
                              <path d="m6 9 6 6 6-6" />
                           </svg>
                        </button>

                        <form
                           id="cart-page-promo-form"
                           hidden={!promoOpen || !!applied}
                           noValidate
                           onSubmit={applyPromo}
                           className="mt-3"
                        >
                           <label htmlFor="cart-page-promo" className="sr-only">
                              Promo code
                           </label>
                           <div className="flex gap-2">
                              <input
                                 id="cart-page-promo"
                                 name="code"
                                 type="text"
                                 autoComplete="off"
                                 autoCapitalize="characters"
                                 spellCheck="false"
                                 placeholder="WELCOME10"
                                 value={code}
                                 aria-invalid={promoError ? "true" : undefined}
                                 aria-describedby={promoError ? "cart-page-promo-error" : undefined}
                                 ref={(el) => (refs.current.promo = el)}
                                 onChange={(event) => typeCode(event.target.value)}
                                 className="block h-9 w-full min-w-0 rounded-lg bg-white px-3 text-sm text-neutral-950 uppercase outline-1 -outline-offset-1 outline-neutral-200 placeholder:text-neutral-600 hover:outline-neutral-300 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 aria-[invalid=true]:outline-red-600 dark:bg-neutral-900 dark:text-neutral-50 dark:outline-neutral-700 dark:placeholder:text-neutral-400 dark:hover:outline-neutral-600 dark:focus:outline-zinc-50 dark:aria-[invalid=true]:outline-red-500"
                              />
                              <button
                                 type="submit"
                                 id="cart-page-promo-apply"
                                 aria-busy={applying ? "true" : undefined}
                                 disabled={applying}
                                 className="group/apply inline-grid h-9 shrink-0 cursor-pointer place-items-center rounded-lg bg-white px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs ring-1 ring-neutral-950/10 transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px aria-busy:cursor-progress motion-reduce:transition-none dark:bg-neutral-800 dark:text-neutral-50 dark:ring-neutral-700 dark:hover:bg-neutral-700 dark:focus-visible:outline-zinc-50"
                              >
                                 <span className="col-start-1 row-start-1 group-aria-busy/apply:invisible">
                                    Apply
                                 </span>
                                 <span className="invisible col-start-1 row-start-1 flex items-center group-aria-busy/apply:visible">
                                    <svg className="size-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                       <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                    </svg>
                                    <span className="sr-only">Applying</span>
                                 </span>
                              </button>
                           </div>
                           <p
                              id="cart-page-promo-error"
                              hidden={!promoError}
                              className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-700 dark:text-red-400"
                           >
                              <svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                 <circle cx="12" cy="12" r="10" />
                                 <line x1="12" x2="12" y1="8" y2="12" />
                                 <line x1="12" x2="12.01" y1="16" y2="16" />
                              </svg>
                              <span id="cart-page-promo-error-text">
                                 {promoError || "Enter a promo code."}
                              </span>
                           </p>
                        </form>

                        <div
                           id="cart-page-promo-applied"
                           hidden={!applied}
                           className="flex items-center justify-between gap-3 rounded-lg bg-white py-1.5 pr-1.5 pl-3 text-sm shadow-xs ring-1 ring-neutral-950/5 dark:bg-neutral-800 dark:ring-white/5"
                        >
                           <p className="flex min-w-0 items-center gap-2">
                              <svg className="size-4 shrink-0 text-neutral-600 dark:text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                 <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
                                 <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
                              </svg>
                              <span id="cart-page-promo-code" className="font-mono text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                                 {applied || "WELCOME10"}
                              </span>
                              <span className="truncate text-neutral-600 dark:text-neutral-400">
                                 10% off
                              </span>
                           </p>
                           <button
                              type="button"
                              id="cart-page-promo-remove"
                              aria-label={`Remove promo code ${applied || "WELCOME10"}`}
                              ref={(el) => (refs.current.unpromo = el)}
                              onClick={removePromo}
                              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50"
                           >
                              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                 <path d="M18 6 6 18" />
                                 <path d="m6 6 12 12" />
                              </svg>
                           </button>
                        </div>
                     </div>

                     <div className="mt-6 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:flex max-lg:justify-center max-lg:border-t max-lg:border-neutral-200 max-lg:bg-white max-lg:px-4 max-lg:pt-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] md:max-lg:justify-end md:max-lg:px-8 dark:max-lg:border-neutral-800 dark:max-lg:bg-neutral-950">
                        <button
                           type="button"
                           id="cart-page-checkout"
                           disabled={totals.count === 0}
                           className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-zinc-950 px-5 text-[15px] font-medium whitespace-nowrap text-white tabular-nums shadow-xs transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none sm:max-lg:max-w-md dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-50"
                        >
                           <span>
                              Checkout · <span id="cart-page-checkout-total">{money(totals.total)}</span>
                           </span>
                        </button>
                     </div>

                     <div className="mt-3 grid grid-cols-2 gap-2">
                        <button type="button" aria-label="Pay with Apple Pay" className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-black text-white transition-colors duration-150 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none dark:ring-1 dark:ring-white/20 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50">
                           <span className="inline-flex items-center gap-1 text-[15px] font-medium">
                              <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                 <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
                              </svg>
                              Pay
                           </span>
                        </button>
                        <button type="button" aria-label="Pay with Google Pay" className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-black text-white transition-colors duration-150 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none dark:ring-1 dark:ring-white/20 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50">
                           <span className="inline-flex items-center gap-1 text-[15px] font-medium">
                              <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                                 <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                 <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                 <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                                 <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                              </svg>
                              Pay
                           </span>
                        </button>
                     </div>
                     <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                        <svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                           <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                           <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Secure checkout · Free 30-day returns
                     </p>
                  </aside>
               </div>
            </div>
            <p id="cart-page-status" role="status" className="sr-only">
               {message}
            </p>
         </div>
         <Footer />
      </>
   );
}