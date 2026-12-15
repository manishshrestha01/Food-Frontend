import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import Navbar from "../../global/components/navbar/Navbar";
import Footer from "../../global/components/navbar/Footer";
import API from "../../http/index";
import { fetchCart, removeFromCart } from "../../store/cartSlice";

const FALLBACK_IMG =
   "https://images.unsplash.com/photo-1542291026-7eec264c27ff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHw1fHxzbmVha2Vyc3xlbnwwfDB8fHwxNzEyMjIzNDAyfDA&ixlib=rb-4.0.3&q=80&w=1080";

// Same totals as the cart page: free delivery from $325, 8% estimated tax.
const THRESHOLD = 325;
const DELIVERY = 9.95;
const RATE = 0.08;
const money = (n) => `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const round = (n) => Math.round(n * 100) / 100;

function readQuantities() {
   try {
      const saved = JSON.parse(sessionStorage.getItem("checkoutQty") || "[]");
      return Array.isArray(saved) ? saved : [];
   } catch {
      return [];
   }
}

export default function Checkout() {
   const dispatch = useDispatch();
   const { token } = useSelector((state) => state.auth);
   const cart = useSelector((state) => state.cart);
   const reduxItems = Array.isArray(cart?.items) ? cart.items : [];

   const [address, setAddress] = useState("");
   const [method, setMethod] = useState("COD");
   const [placing, setPlacing] = useState(false);
   const [error, setError] = useState("");
   const [placedOrder, setPlacedOrder] = useState(null);

   useEffect(() => {
      if (token) dispatch(fetchCart());
   }, [token, dispatch]);

   if (!token) return <Navigate to="/login" replace />;

   const qtyMap = new Map(readQuantities().map((q) => [String(q.id), Number(q.qty) || 1]));
   const items = reduxItems.map((raw, index) => {
      const id = String(raw?._id ?? raw?.id ?? index);
      const max = Math.max(1, Number(raw?.productQuantity) || 1);
      const qty = Math.min(max, Math.max(1, qtyMap.get(id) || 1));
      const rawImg = raw?.productImage ?? raw?.image ?? FALLBACK_IMG;
      return {
         id,
         name: raw?.productName ?? raw?.name ?? "Untitled item",
         price: Number(raw?.productPrice ?? raw?.price ?? 0),
         image: rawImg?.toLowerCase?.().endsWith(".pdf") ? FALLBACK_IMG : rawImg || FALLBACK_IMG,
         qty,
      };
   });

   const count = items.reduce((n, p) => n + p.qty, 0);
   const subtotal = round(items.reduce((sum, p) => sum + p.price * p.qty, 0));
   const delivery = count === 0 || subtotal >= THRESHOLD ? 0 : DELIVERY;
   const tax = round(subtotal * RATE);
   const total = round(subtotal + delivery + tax);

   const placeOrder = async (event) => {
      event.preventDefault();
      if (placing || items.length === 0) return;
      const shippingAddress = address.trim();
      if (!shippingAddress) {
         setError("Enter your delivery address.");
         return;
      }
      setError("");
      setPlacing(true);
      try {
         const body = {
            item: items.length === 1
               ? { product: items[0].id, quantity: items[0].qty }
               : items.map((p) => ({ product: p.id, quantity: p.qty })),
            totalAmount: total,
            shippingAddress,
            paymentDetails: {
               method,
               status: method === "COD" ? "unpaid" : "pending",
            },
         };
         const orderResponse = await API.post("/api/orders", body);
         const order = orderResponse.data?.data;

         if (method === "khalti") {
            // Khalti amount is in paisa (1 rupee = 100 paisa).
            const amount = Math.max(1000, Math.round(total * 100));
            const paymentResponse = await API.post("/api/payment/khalti", {
               orderId: order?._id,
               amount,
            });
            const paymentUrl = paymentResponse.data?.payment_url;
            if (!paymentUrl) throw new Error("The server did not send a Khalti payment link.");
            window.location.assign(paymentUrl);
            return;
         }

         // Cash on delivery: the order is placed, so empty the cart.
         sessionStorage.removeItem("checkoutQty");
         for (const item of items) {
            await dispatch(removeFromCart(item.id));
         }
         setPlacedOrder(order);
      } catch (err) {
         setError(err?.response?.data?.message || err?.message || "Could not place your order.");
      } finally {
         setPlacing(false);
      }
   };

   return (
      <>
         <Navbar />
         <div className="px-4 pt-10 pb-16 md:px-8 md:pt-16">
            <div className="mx-auto max-w-5xl">
               <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-neutral-50">
                  Checkout
               </h1>
               <Link to="/cart" className="mt-1 inline-block text-sm font-medium text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-400">
                  Back to cart
               </Link>

               {placedOrder ? (
                  <div className="mt-8 rounded-2xl bg-neutral-100 p-6 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                     <h2 className="text-lg font-semibold text-neutral-950 dark:text-neutral-50">Order placed</h2>
                     <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                        Your order was created. Pay cash when it arrives.
                     </p>
                     <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                        Order number: <span className="font-mono text-neutral-950 dark:text-neutral-50">{placedOrder._id}</span>
                     </p>
                     <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                        Total: <span className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">{money(total)}</span>
                     </p>
                     <Link to="/" className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950">
                        Continue shopping
                     </Link>
                  </div>
               ) : (
                  <form onSubmit={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
                     <div className="space-y-6">
                        <section className="rounded-2xl bg-neutral-100 p-5 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                           <label htmlFor="checkout-address" className="block text-base font-semibold text-neutral-950 dark:text-neutral-50">
                              Delivery address
                           </label>
                           <textarea
                              id="checkout-address"
                              rows="3"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              placeholder="Name, street, city, phone number"
                              className="mt-3 block w-full rounded-lg bg-white px-3 py-2 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 dark:bg-neutral-950 dark:text-neutral-50 dark:outline-neutral-700"
                           />
                        </section>

                        <section className="rounded-2xl bg-neutral-100 p-5 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                           <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Payment method</h2>
                           <div className="mt-3 space-y-3">
                              <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-white p-3 text-sm text-neutral-950 ring-1 ring-neutral-200 has-[:checked]:ring-2 has-[:checked]:ring-zinc-950 dark:bg-neutral-950 dark:text-neutral-50 dark:ring-neutral-700">
                                 <input type="radio" name="method" value="COD" checked={method === "COD"} onChange={() => setMethod("COD")} />
                                 <span>
                                    <span className="block font-medium">Cash on delivery</span>
                                    <span className="block text-[13px] text-neutral-600 dark:text-neutral-400">Pay cash when the order arrives.</span>
                                 </span>
                              </label>
                              <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-white p-3 text-sm text-neutral-950 ring-1 ring-neutral-200 has-[:checked]:ring-2 has-[:checked]:ring-zinc-950 dark:bg-neutral-950 dark:text-neutral-50 dark:ring-neutral-700">
                                 <input type="radio" name="method" value="khalti" checked={method === "khalti"} onChange={() => setMethod("khalti")} />
                                 <span>
                                    <span className="block font-medium">Khalti</span>
                                    <span className="block text-[13px] text-neutral-600 dark:text-neutral-400">Pay online with Khalti.</span>
                                 </span>
                              </label>
                           </div>
                        </section>

                        <section className="rounded-2xl bg-neutral-100 p-5 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                           <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Items ({count})</h2>
                           {items.length === 0 ? (
                              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">Your cart is empty.</p>
                           ) : (
                              <ul className="mt-3 divide-y divide-neutral-200 dark:divide-neutral-800">
                                 {items.map((p) => (
                                    <li key={p.id} className="flex items-center gap-3 py-3">
                                       <img src={p.image} alt={p.name} onError={(e) => (e.currentTarget.src = FALLBACK_IMG)} className="size-14 shrink-0 rounded-lg bg-white object-contain p-1 dark:bg-neutral-800" />
                                       <div className="min-w-0 flex-1">
                                          <p className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-50">{p.name}</p>
                                          <p className="text-[13px] text-neutral-600 dark:text-neutral-400">
                                             Qty {p.qty} · {money(p.price)} each
                                          </p>
                                       </div>
                                       <p className="text-sm font-medium text-neutral-950 tabular-nums dark:text-neutral-50">{money(p.price * p.qty)}</p>
                                    </li>
                                 ))}
                              </ul>
                           )}
                        </section>
                     </div>

                     <aside className="h-fit rounded-3xl bg-neutral-100 p-6 lg:sticky lg:top-6 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                        <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Order summary</h2>
                        <dl className="mt-5 space-y-3 text-sm">
                           <div className="flex justify-between gap-4">
                              <dt className="text-neutral-600 dark:text-neutral-400">Subtotal</dt>
                              <dd className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">{money(subtotal)}</dd>
                           </div>
                           <div className="flex justify-between gap-4">
                              <dt className="text-neutral-600 dark:text-neutral-400">Delivery</dt>
                              <dd className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">{count === 0 ? "—" : delivery ? money(delivery) : "Free"}</dd>
                           </div>
                           <div className="flex justify-between gap-4">
                              <dt className="text-neutral-600 dark:text-neutral-400">Estimated tax</dt>
                              <dd className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">{money(tax)}</dd>
                           </div>
                           <div className="flex justify-between gap-4 border-t border-neutral-950/10 pt-3 text-base dark:border-neutral-800">
                              <dt className="font-semibold text-neutral-950 dark:text-neutral-50">Total</dt>
                              <dd className="font-semibold text-neutral-950 tabular-nums dark:text-neutral-50">{money(total)}</dd>
                           </div>
                        </dl>

                        {error && (
                           <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">
                              {error}
                           </p>
                        )}

                        <button
                           type="submit"
                           disabled={placing || items.length === 0}
                           className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-zinc-950 px-5 text-[15px] font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
                        >
                           {placing
                              ? "Placing order..."
                              : method === "khalti"
                                ? `Pay with Khalti · ${money(total)}`
                                : `Place order · ${money(total)}`}
                        </button>
                     </aside>
                  </form>
               )}
            </div>
         </div>
         <Footer />
      </>
   );
}
