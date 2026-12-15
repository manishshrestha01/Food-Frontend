import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../global/components/navbar/Navbar";
import Footer from "../../global/components/navbar/Footer";
import { cancelOrder, deleteOrder, fetchOrder, updateOrder } from "../../store/orderSlice";

const FALLBACK_IMG =
   "https://images.unsplash.com/photo-1542291026-7eec264c27ff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHw1fHxzbmVha2Vyc3xlbnwwfDB8fHwxNzEyMjIzNDAyfDA&ixlib=rb-4.0.3&q=80&w=1080";

const money = (n) => `$${Number(n || 0).toFixed(2)}`;
const formatDate = (value) => {
   if (!value) return "";
   const date = new Date(value);
   return Number.isNaN(date.getTime())
      ? ""
      : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};
const label = (value) => String(value || "").replace(/_/g, " ");

const STATUS_STYLES = {
   pending: "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20",
   preparing: "bg-blue-50 text-blue-800 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20",
   "out for delivery": "bg-blue-50 text-blue-800 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20",
   completed: "bg-green-50 text-green-800 ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20",
   delivered: "bg-green-50 text-green-800 ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20",
   cancelled: "bg-red-50 text-red-800 ring-red-600/20 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20",
};

const STEPS = ["pending", "preparing", "out for delivery", "delivered"];

function Progress({ status }) {
   if (status === "cancelled") {
      return (
         <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-400">
            This order was cancelled.
         </p>
      );
   }
   const activeIndex = Math.max(0, STEPS.indexOf(status));
   return (
      <ol className="mt-4 grid grid-cols-4 gap-2">
         {STEPS.map((step, index) => {
            const done = index <= activeIndex;
            return (
               <li key={step} className="flex flex-col gap-1.5">
                  <span className={`h-1.5 rounded-full ${done ? "bg-zinc-950 dark:bg-zinc-50" : "bg-neutral-200 dark:bg-neutral-800"}`} />
                  <span className={`text-[12px] capitalize ${done ? "font-medium text-neutral-950 dark:text-neutral-50" : "text-neutral-600 dark:text-neutral-400"}`}>
                     {step}
                  </span>
               </li>
            );
         })}
      </ol>
   );
}

export default function OrderDetails() {
   const { id } = useParams();
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const { token } = useSelector((state) => state.auth);
   const selected = useSelector((state) => state.order.selected);
   const message = useSelector((state) => state.order.message);

   const [notFound, setNotFound] = useState(false);
   const [error, setError] = useState("");
   const [busy, setBusy] = useState(false);
   const [editing, setEditing] = useState(false);
   const [address, setAddress] = useState("");

   useEffect(() => {
      if (!token || !id) return;
      let alive = true;
      dispatch(fetchOrder(id)).then((result) => {
         if (!alive) return;
         if (!result.ok) {
            setNotFound(true);
            setError(result.message || "Could not load the order.");
         } else {
            setNotFound(false);
         }
      });
      return () => {
         alive = false;
      };
   }, [id, token, dispatch]);

   if (!token) return <Navigate to="/login" replace />;

   const order = selected?._id === id ? selected : null;
   const loading = !order && !notFound;
   const items = Array.isArray(order?.item) ? order.item : order?.item ? [order.item] : [];
   const canCancel = order && order.status === "pending";
   const payment = order?.paymentDetails || {};

   const saveAddress = async (event) => {
      event.preventDefault();
      const next = address.trim();
      if (!next) {
         setError("Enter a delivery address.");
         return;
      }
      setError("");
      setBusy(true);
      const result = await dispatch(updateOrder(id, { shippingAddress: next }));
      if (result.ok) {
         await dispatch(fetchOrder(id));
         setEditing(false);
      } else {
         setError(result.message || "Could not update the order.");
      }
      setBusy(false);
   };

   const cancel = async () => {
      if (!window.confirm("Cancel this order?")) return;
      setError("");
      setBusy(true);
      const result = await dispatch(cancelOrder(id));
      if (result.ok) await dispatch(fetchOrder(id));
      else setError(result.message || "Could not cancel the order.");
      setBusy(false);
   };

   const remove = async () => {
      if (!window.confirm("Delete this order? This cannot be undone.")) return;
      setError("");
      setBusy(true);
      const result = await dispatch(deleteOrder(id));
      setBusy(false);
      if (result.ok) navigate("/orders");
      else setError(result.message || "Could not delete the order.");
   };

   return (
      <>
         <Navbar />
         <div className="px-4 pt-10 pb-16 md:px-8 md:pt-14">
            <div className="mx-auto max-w-5xl">
               <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-50">
                  <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                     <path d="m12 19-7-7 7-7" />
                     <path d="M19 12H5" />
                  </svg>
                  Back to orders
               </Link>

               {loading && <p className="mt-8 text-sm text-neutral-600 dark:text-neutral-400">Loading order...</p>}

               {!loading && !order && (
                  <div className="mt-8 rounded-xl border border-dashed border-neutral-300 px-6 py-10 text-center dark:border-neutral-700">
                     <p className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Order not found</p>
                     <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                        {error || message || "This order does not exist or is not yours."}
                     </p>
                  </div>
               )}

               {!loading && order && (
                  <>
                     <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                        <div>
                           <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-neutral-50">
                              Order details
                           </h1>
                           <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                              <span className="font-mono text-neutral-950 dark:text-neutral-50">{order._id}</span>
                              {order.createdAt ? ` · Placed ${formatDate(order.createdAt)}` : ""}
                           </p>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${STATUS_STYLES[order.status] || "bg-neutral-100 text-neutral-950 ring-neutral-500/15 dark:bg-neutral-800 dark:text-neutral-300"}`}>
                           <span aria-hidden="true" className="size-1.5 rounded-full bg-current opacity-70" />
                           {label(order.status)}
                        </span>
                     </div>

                     <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
                        <div className="space-y-6">
                           <section className="rounded-2xl bg-neutral-100 p-5 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                              <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Progress</h2>
                              <Progress status={order.status} />
                           </section>

                           <section className="rounded-2xl bg-neutral-100 p-5 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                              <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">
                                 Items ({items.reduce((n, e) => n + (Number(e?.quantity) || 1), 0)})
                              </h2>
                              <ul className="mt-3 divide-y divide-neutral-200 dark:divide-neutral-800">
                                 {items.map((entry, index) => {
                                    const product = entry?.product && typeof entry.product === "object" ? entry.product : {};
                                    const rawImg = product.productImage || FALLBACK_IMG;
                                    const image = String(rawImg).toLowerCase().endsWith(".pdf") ? FALLBACK_IMG : rawImg;
                                    const quantity = Number(entry?.quantity) || 1;
                                    const price = Number(product.productPrice) || 0;
                                    return (
                                       <li key={product._id || index} className="flex items-center gap-3 py-3">
                                          <img src={image} alt={product.productName || "Product"} onError={(e) => (e.currentTarget.src = FALLBACK_IMG)} className="size-16 shrink-0 rounded-lg bg-white object-contain p-1.5 dark:bg-neutral-800" />
                                          <div className="min-w-0 flex-1">
                                             <p className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-50">
                                                {product._id ? (
                                                   <Link to={`/product-details/${product._id}`} className="underline-offset-4 hover:underline">
                                                      {product.productName || "Product"}
                                                   </Link>
                                                ) : (
                                                   product.productName || "Product"
                                                )}
                                             </p>
                                             <p className="text-[13px] text-neutral-600 dark:text-neutral-400">
                                                Qty {quantity} · {money(price)} each
                                             </p>
                                          </div>
                                          <p className="text-sm font-medium text-neutral-950 tabular-nums dark:text-neutral-50">
                                             {money(price * quantity)}
                                          </p>
                                       </li>
                                    );
                                 })}
                              </ul>
                           </section>

                           <section className="rounded-2xl bg-neutral-100 p-5 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                 <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Delivery address</h2>
                                 {!editing && (
                                    <button type="button" onClick={() => { setAddress(order.shippingAddress || ""); setEditing(true); setError(""); }} disabled={busy} className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium text-neutral-950 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800">
                                       Edit address
                                    </button>
                                 )}
                              </div>
                              {editing ? (
                                 <form onSubmit={saveAddress} className="mt-3 flex flex-wrap items-end gap-2">
                                    <div className="min-w-0 flex-1 basis-64">
                                       <label htmlFor="order-address" className="sr-only">Delivery address</label>
                                       <textarea
                                          id="order-address"
                                          rows="2"
                                          value={address}
                                          onChange={(e) => setAddress(e.target.value)}
                                          className="block w-full rounded-lg bg-white px-3 py-2 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 dark:bg-neutral-950 dark:text-neutral-50 dark:outline-neutral-700"
                                       />
                                    </div>
                                    <button type="submit" disabled={busy} className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-zinc-950 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-950">
                                       Save
                                    </button>
                                    <button type="button" onClick={() => { setEditing(false); setAddress(order.shippingAddress || ""); setError(""); }} className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium text-neutral-950 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50">
                                       Cancel
                                    </button>
                                 </form>
                              ) : (
                                 <p className="mt-2 text-sm text-neutral-950 dark:text-neutral-50">{order.shippingAddress || "—"}</p>
                              )}
                           </section>
                        </div>

                        <aside className="rounded-3xl bg-neutral-100 p-6 lg:sticky lg:top-6 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
                           <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Summary</h2>
                           <dl className="mt-5 space-y-3 text-sm">
                              <div className="flex justify-between gap-4">
                                 <dt className="text-neutral-600 dark:text-neutral-400">Payment method</dt>
                                 <dd className="font-medium capitalize text-neutral-950 dark:text-neutral-50">{label(payment.method) || "—"}</dd>
                              </div>
                              <div className="flex justify-between gap-4">
                                 <dt className="text-neutral-600 dark:text-neutral-400">Payment status</dt>
                                 <dd className="font-medium capitalize text-neutral-950 dark:text-neutral-50">{label(payment.status) || "—"}</dd>
                              </div>
                              <div className="flex justify-between gap-4 border-t border-neutral-950/10 pt-3 text-base dark:border-neutral-800">
                                 <dt className="font-semibold text-neutral-950 dark:text-neutral-50">Total</dt>
                                 <dd className="font-semibold text-neutral-950 tabular-nums dark:text-neutral-50">{money(order.totalAmount)}</dd>
                              </div>
                           </dl>

                           {error && <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">{error}</p>}

                           <div className="mt-6 space-y-2">
                              {canCancel && (
                                 <button type="button" onClick={cancel} disabled={busy} className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-950 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800">
                                    Cancel order
                                 </button>
                              )}
                              <button type="button" onClick={remove} disabled={busy} className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30 dark:bg-neutral-900 dark:text-red-400">
                                 Delete order
                              </button>
                           </div>
                        </aside>
                     </div>
                  </>
               )}
            </div>
         </div>
         <Footer />
      </>
   );
}
