import { useEffect, useRef, useState } from "react";
const ITEMS = [
   { id: "court-low", name: "Court Low", variant: "Black leather", image: "https://readymadeui.com/images/product9.webp", alt: "Court Low sneaker in black leather with a red heel tab", price: 96, was: 120, badge: "−20%", sizes: [{"s":"US 7","out":false},{"s":"US 8","out":true},{"s":"US 9","out":false},{"s":"US 10","out":false},{"s":"US 11","out":false},{"s":"US 12","out":false}], size: "", error: false, gone: null },
   { id: "field-high", name: "Field High", variant: "Stone grey suede", image: "https://readymadeui.com/images/product10.webp", alt: "Field High sneaker in grey and cream suede with an icy blue sole", price: 148, low: "Only 2 left in US 10", sizes: [{"s":"US 7","out":false},{"s":"US 8","out":false},{"s":"US 9","out":false},{"s":"US 10","out":false},{"s":"US 11","out":true},{"s":"US 12","out":true}], size: "", error: false, gone: null },
   { id: "airstep-runner", name: "Airstep Runner", variant: "Navy knit", image: "https://readymadeui.com/images/product12.webp", alt: "Airstep Runner in navy knit with a white air sole", price: 118, sizes: [{"s":"US 7","out":false},{"s":"US 8","out":false},{"s":"US 9","out":false},{"s":"US 10","out":false},{"s":"US 11","out":false},{"s":"US 12","out":false}], size: "", error: false, gone: null },
   { id: "ridge-trail", name: "Ridge Trail", variant: "Black and cobalt", image: "https://readymadeui.com/images/product13.webp", alt: "Pair of Ridge Trail shoes in black with cobalt overlays and red laces", price: 132, sizes: [{"s":"US 7","out":true},{"s":"US 8","out":false},{"s":"US 9","out":false},{"s":"US 10","out":false},{"s":"US 11","out":false},{"s":"US 12","out":false}], size: "", error: false, gone: null },
   { id: "canvas-lo", name: "Canvas Lo", variant: "Black canvas", image: "https://readymadeui.com/images/product14.webp", alt: "Pair of Canvas Lo sneakers in black canvas with white toe caps", price: 64, sizes: [{"s":"US 7","out":false},{"s":"US 8","out":false},{"s":"US 9","out":false},{"s":"US 10","out":false},{"s":"US 11","out":false},{"s":"US 12","out":false}], size: "", error: false, gone: null },
   { id: "wren-oxford", name: "Wren Oxford", variant: "Black patent leather", image: "https://readymadeui.com/images/product15.webp", alt: "Pair of Wren Oxford shoes in black patent leather", price: 185, soldOut: true, sizes: [], size: "", error: false, gone: null },
];

const money = (n) => `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const plural = (n) => (n === 1 ? "1 item" : `${n} items`);

export default function Wishlist() {
   const [items, setItems] = useState(ITEMS);
   const [bag, setBag] = useState(2);
   const [message, setMessage] = useState("");
   const refs = useRef({});
   const focusNext = useRef(null);
   useEffect(() => {
      if (focusNext.current) refs.current[focusNext.current]?.focus();
      focusNext.current = null;
   });
   const saved = items.filter((p) => !p.gone).length;
   const change = (p, values) => items.map((i) => (i.id === p.id ? { ...i, ...values } : i));
   const left = (next) => next.filter((p) => !p.gone).length;

   // A size must be chosen before Move to bag: the line under the size turns into the error (so
   // nothing moves), the size is marked invalid and takes focus. Choosing one clears it.
   const pickSize = (p, size) => setItems(change(p, { size, error: size ? false : p.error }));
   const moveToBag = (p) => {
      if (!p.size) {
         setItems(change(p, { error: true }));
         setMessage(`Choose a size for ${p.name} first.`);
         focusNext.current = `size:${p.id}`;
         return;
      }
      // Moved or removed, the pair leaves one sentence and Undo in its place, with Undo focused.
      const next = change(p, { gone: "moved" });
      setItems(next);
      setBag(bag + 1);
      setMessage(`${p.name}, ${p.size}, moved to your bag. ${plural(left(next))} left in your wishlist.`);
      focusNext.current = `undo:${p.id}`;
   };
   const remove = (p) => {
      const next = change(p, { gone: "removed" });
      setItems(next);
      setMessage(`${p.name} removed from your wishlist. ${plural(left(next))} left.`);
      focusNext.current = `undo:${p.id}`;
   };
   // Undo puts the pair back (and takes it out of the bag if it went there), focus on the button
   // that sent it away.
   const undo = (p) => {
      const next = change(p, { gone: null });
      setItems(next);
      if (p.gone === "moved") setBag(bag - 1);
      setMessage(`${p.name} is back in your wishlist. ${plural(left(next))} saved.`);
      focusNext.current = `${p.gone === "moved" ? "move" : "remove"}:${p.id}`;
   };

   return (
      <section id="wl-page" aria-labelledby="wl-page-title" className="bg-white px-4 py-12 md:px-8 md:py-16 dark:bg-neutral-950">
         <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
               <div className="min-w-0">
                  <h1 id="wl-page-title" className="text-2xl font-semibold tracking-tight text-balance text-neutral-950 sm:text-3xl dark:text-neutral-50">Wishlist <span className="font-normal text-neutral-600 tabular-nums dark:text-neutral-400">(<span id="wl-page-count">{saved}</span>)</span></h1>
                  <p className="mt-1 text-sm text-pretty text-neutral-600 dark:text-neutral-400">Saved to your Kestrel account, so it's the same on your phone and laptop.</p>
               </div>
               <a href="#" id="wl-page-bag" className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 10a4 4 0 0 1-8 0" /><path d="M3.103 6.034h17.794" /><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" /></svg>Bag<span id="wl-page-bag-count" className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-950 px-1.5 text-xs font-medium text-white tabular-nums dark:bg-neutral-50 dark:text-neutral-950">{bag}</span><span id="wl-page-bag-word" className="sr-only">{bag === 1 ? " item" : " items"}</span></a>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
               {items.map((p) => (
                  <li key={p.id} data-item={p.id} data-name={p.name} className="flex flex-col">
                     <div data-card="" hidden={!!p.gone} className="flex grow flex-col">
                        <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
                           {p.soldOut ? (
                              <>
                                 <img src={p.image} alt={p.alt} className="size-full object-contain p-4 opacity-50 sm:p-6" />
                              </>
                           ) : (
                              <>
                                 <img src={p.image} alt={p.alt} className="size-full object-contain p-4 sm:p-6" />
                              </>
                           )}
                           {p.badge && (
                              <>
                                 <span className="absolute top-3 left-3 rounded-full bg-red-600 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-white"><span className="sr-only">Save </span>{p.badge}</span>
                              </>
                           )}
                           {p.soldOut && (
                              <>
                                 <span className="absolute top-3 left-3 rounded-full bg-white px-2 py-0.5 text-xs font-medium whitespace-nowrap text-neutral-950 shadow-xs dark:bg-neutral-900 dark:text-neutral-50">Sold out</span>
                              </>
                           )}
                           <button type="button" data-remove="" aria-label={`Remove ${p.name} from wishlist`} ref={(el) => (refs.current[`remove:${p.id}`] = el)} onClick={() => remove(p)} className="absolute top-2 right-2 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-600 shadow-xs ring-1 ring-neutral-950/5 backdrop-blur transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none dark:bg-neutral-900/90 dark:text-neutral-400 dark:ring-white/5 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
                        </div>
                        <h2 className="mt-3 text-sm font-medium text-neutral-950 dark:text-neutral-50"><a href="#" className="-my-0.5 inline-block rounded-sm py-0.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:focus-visible:outline-zinc-50">{p.name}</a></h2>
                        <p className="mt-0.5 text-[13px] text-neutral-600 dark:text-neutral-400">{p.variant}</p>
                        {p.was ? (
                           <>
                              <p className="mt-1.5 text-sm font-medium text-neutral-950 tabular-nums dark:text-neutral-50"><span className="text-red-700 dark:text-red-400"><span className="sr-only">Now </span>{money(p.price)}</span> <span className="font-normal text-neutral-600 line-through dark:text-neutral-400"><span className="sr-only">was </span>{money(p.was)}</span></p>
                           </>
                        ) : (
                           <>
                              <p className="mt-1.5 text-sm font-medium text-neutral-950 tabular-nums dark:text-neutral-50">{money(p.price)}</p>
                           </>
                        )}
                        <div className="mt-auto pt-4">
                           {p.soldOut ? (
                              <>
                                 <p className="mt-1.5 flex min-h-5 items-center gap-1.5 text-[13px] text-neutral-600 dark:text-neutral-400"><span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-neutral-400"></span><span className="font-medium text-neutral-950 dark:text-neutral-50">Sold out in every size</span></p>
                                 <a href="#" className="mt-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50">Find similar</a>
                              </>
                           ) : (
                              <>
                                 <div className="flex items-center gap-2">
                                    <label htmlFor={`wl-page-size-${p.id}`} className="shrink-0 text-[13px] font-medium text-neutral-950 dark:text-neutral-50">Size</label>
                                    <div className="relative min-w-0 grow">
                                       <select id={`wl-page-size-${p.id}`} data-size="" aria-describedby={`wl-page-note-${p.id}`} value={p.size} aria-invalid={p.error ? "true" : undefined} ref={(el) => (refs.current[`size:${p.id}`] = el)} onChange={(event) => pickSize(p, event.target.value)} className="block h-9 w-full min-w-0 cursor-pointer appearance-none rounded-lg bg-neutral-100 pr-8 pl-3 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 hover:outline-neutral-300 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 aria-[invalid=true]:outline-red-600 dark:bg-neutral-900 dark:text-neutral-50 dark:outline-neutral-700 dark:hover:outline-neutral-600 dark:focus:outline-zinc-50 dark:aria-[invalid=true]:outline-red-500">
                                          <option value="">Choose</option>
                                          {p.sizes.map((o) => (
                                             <option key={o.s} value={o.s} disabled={o.out}>{o.s}{o.out ? " · sold out" : ""}</option>
                                          ))}
                                       </select>
                                       <svg className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-neutral-600 dark:text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                                    </div>
                                 </div>
                                 <p id={`wl-page-note-${p.id}`} className="mt-1.5 flex min-h-5 items-center gap-1.5 text-[13px] text-neutral-600 dark:text-neutral-400">
                                    <span data-stock="" hidden={p.error} className="flex min-w-0 items-center gap-1.5">
                                       {p.low ? (
                                          <>
                                             <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-500"></span><span className="font-medium text-amber-800 dark:text-amber-400">{p.low}</span>
                                          </>
                                       ) : (
                                          <>
                                             <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-green-500"></span><span className="font-medium text-green-700 dark:text-green-400">In stock</span>
                                          </>
                                       )}
                                    </span>
                                    <span data-error="" hidden={!p.error} className="flex min-w-0 items-center gap-1.5 text-red-700 dark:text-red-400"><svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>Choose a size first</span>
                                 </p>
                                 <button type="button" data-move="" ref={(el) => (refs.current[`move:${p.id}`] = el)} onClick={() => moveToBag(p)} className="mt-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 10a4 4 0 0 1-8 0" /><path d="M3.103 6.034h17.794" /><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" /></svg>Move to bag</button>
                              </>
                           )}
                        </div>
                     </div>
                     <div data-gone="" hidden={!p.gone} className="flex h-full min-h-56 grow flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-300 p-4 text-center dark:border-neutral-700">
                        <p className="min-w-0 text-sm text-pretty text-neutral-600 dark:text-neutral-400"><span className="font-medium text-neutral-950 dark:text-neutral-50">{p.name}</span> <span data-gone-what="">{p.gone === "moved" ? `moved to your bag in ${p.size}.` : "removed from your wishlist."}</span></p>
                        <button type="button" data-undo="" ref={(el) => (refs.current[`undo:${p.id}`] = el)} onClick={() => undo(p)} className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-white px-3 text-[13px] font-medium whitespace-nowrap text-neutral-950 shadow-xs ring-1 ring-neutral-950/10 transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px motion-reduce:transition-none dark:bg-neutral-800 dark:text-neutral-50 dark:ring-neutral-700 dark:hover:bg-neutral-700 dark:focus-visible:outline-zinc-50"><svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" /></svg>Undo<span className="sr-only"> for {p.name}</span></button>
                     </div>
                  </li>
               ))}
            </ul>
            <div id="wl-page-empty" hidden={saved > 0} className="mt-8 rounded-xl border border-dashed border-neutral-300 px-6 py-10 text-center dark:border-neutral-700">
               <p className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Your wishlist is empty</p>
               <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Tap the heart on any pair and it will wait for you here.</p>
            </div>
            <p id="wl-page-status" role="status" className="sr-only">{message}</p>
         </div>
      </section>
   );
}