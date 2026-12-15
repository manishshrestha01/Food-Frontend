import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import Navbar from "../../global/components/navbar/Navbar";
import Footer from "../../global/components/navbar/Footer";
import { STATUS } from "../../global/status/status";
import { cancelOrder, deleteOrder, fetchOrders, updateOrder } from "../../store/orderSlice";

const FALLBACK_IMG =
   "https://images.unsplash.com/photo-1542291026-7eec264c27ff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHw1fHxzbmVha2Vyc3xlbnwwfDB8fHwxNzEyMjIzNDAyfDA&ixlib=rb-4.0.3&q=80&w=1080";

const money = (n) => `$${Number(n || 0).toFixed(2)}`;
const formatDate = (value) => {
   if (!value) return "";
   const date = new Date(value);
   return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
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

function OrderItems({ items }) {
   const list = Array.isArray(items) ? items : items ? [items] : [];
   return (
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
         {list.map((entry, index) => {
            const product = entry?.product && typeof entry.product === "object" ? entry.product : {};
            const rawImg = product.productImage || FALLBACK_IMG;
            const image = String(rawImg).toLowerCase().endsWith(".pdf") ? FALLBACK_IMG : rawImg;
            return (
               <li key={product._id || index} className="flex min-w-0 items-center gap-3">
                  <div className="relative size-16 shrink-0 rounded-lg bg-neutral-100 p-1.5 dark:bg-neutral-800">
                     <img src={image} alt={product.productName || "Product"} onError={(e) => (e.currentTarget.src = FALLBACK_IMG)} className="size-full object-contain" />
                  </div>
                  <div className="min-w-0">
                     <p className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-50">{product.productName || "Product"}</p>
                     <p className="text-[13px] text-neutral-600 dark:text-neutral-400">
                        Qty {entry?.quantity ?? 1} · <span className="tabular-nums">{money(product.productPrice)}</span>
                     </p>
                  </div>
               </li>
            );
         })}
      </ul>
   );
}

function OrderCard({ order }) {
   const dispatch = useDispatch();
   const [editing, setEditing] = useState(false);
   const [address, setAddress] = useState(order.shippingAddress || "");
   const [error, setError] = useState("");
   const [busy, setBusy] = useState(false);

   const canCancel = order.status === "pending";
   const payment = order.paymentDetails || {};

   const saveAddress = async (event) => {
      event.preventDefault();
      const next = address.trim();
      if (!next) {
         setError("Enter a delivery address.");
         return;
      }
      setError("");
      setBusy(true);
      const result = await dispatch(updateOrder(order._id, { shippingAddress: next }));
      setBusy(false);
      if (result.ok) setEditing(false);
      else setError(result.message || "Could not update the order.");
   };

   const cancel = async () => {
      setError("");
      setBusy(true);
      const result = await dispatch(cancelOrder(order._id));
      setBusy(false);
      if (!result.ok) setError(result.message || "Could not cancel the order.");
   };

   const remove = async () => {
      if (!window.confirm("Delete this order? This cannot be undone.")) return;
      setError("");
      setBusy(true);
      const result = await dispatch(deleteOrder(order._id));
      setBusy(false);
      if (!result.ok) setError(result.message || "Could not delete the order.");
   };

   return (
      <article className="rounded-xl bg-white p-5 shadow-xs ring-1 ring-neutral-950/10 sm:p-6 dark:bg-neutral-900 dark:ring-neutral-800">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
               <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${STATUS_STYLES[order.status] || "bg-neutral-100 text-neutral-950 ring-neutral-500/15 dark:bg-neutral-800 dark:text-neutral-300"}`}>
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-current opacity-70" />
                  {label(order.status)}
               </span>
               <p className="text-[13px] text-neutral-600 dark:text-neutral-400">
                  <span className="font-mono text-[13px] text-neutral-950 dark:text-neutral-50">{order._id}</span>
                  {order.createdAt ? ` · ${formatDate(order.createdAt)}` : ""} ·{" "}
                  <span className="tabular-nums">{money(order.totalAmount)}</span>
               </p>
            </div>
            <p className="text-[13px] text-neutral-600 dark:text-neutral-400">
               {label(payment.method) || "—"} · {label(payment.status) || "—"}
            </p>
         </div>

         <OrderItems items={order.item} />

         <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            {editing ? (
               <form onSubmit={saveAddress} className="flex flex-wrap items-end gap-2">
                  <div className="min-w-0 flex-1 basis-64">
                     <label htmlFor={`address-${order._id}`} className="block text-[13px] text-neutral-600 dark:text-neutral-400">
                        Delivery address
                     </label>
                     <input
                        id={`address-${order._id}`}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="mt-1 block h-9 w-full rounded-lg bg-neutral-100 px-3 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 dark:bg-neutral-950 dark:text-neutral-50 dark:outline-neutral-700"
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
               <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                     Deliver to: <span className="text-neutral-950 dark:text-neutral-50">{order.shippingAddress || "—"}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                     <Link to={`/orders/${order._id}`} className="inline-flex h-9 items-center rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium text-neutral-950 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800">
                        View details
                     </Link>
                     <button type="button" onClick={() => setEditing(true)} disabled={busy} className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium text-neutral-950 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800">
                        Edit address
                     </button>
                     {canCancel && (
                        <button type="button" onClick={cancel} disabled={busy} className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-red-200 bg-white px-3.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30 dark:bg-neutral-900 dark:text-red-400">
                           Cancel order
                        </button>
                     )}
                     <button type="button" onClick={remove} disabled={busy} className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-red-200 bg-white px-3.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30 dark:bg-neutral-900 dark:text-red-400">
                        Delete order
                     </button>
                  </div>
               </div>
            )}
            {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{error}</p>}
         </div>
      </article>
   );
}

export default function Orders() {
   const dispatch = useDispatch();
   const { token } = useSelector((state) => state.auth);
   const { data: orders, status, message } = useSelector((state) => state.order);

   useEffect(() => {
      if (token) dispatch(fetchOrders());
   }, [token, dispatch]);

   if (!token) return <Navigate to="/login" replace />;

   return (
      <>
         <Navbar />
         <div className="px-4 pt-10 pb-16 md:px-8 md:pt-14">
            <div className="mx-auto max-w-5xl">
               <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-neutral-50">Your orders</h1>
               <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  {orders.length === 1 ? "1 order" : `${orders.length} orders`}
               </p>

               {status === STATUS.LOADING && (
                  <p className="mt-8 text-sm text-neutral-600 dark:text-neutral-400">Loading orders...</p>
               )}
               {status === STATUS.ERROR && (
                  <p role="alert" className="mt-8 text-sm text-red-700 dark:text-red-400">{message}</p>
               )}
               {status === STATUS.SUCCESS && orders.length === 0 && (
                  <div className="mt-8 rounded-xl border border-dashed border-neutral-300 px-6 py-10 text-center dark:border-neutral-700">
                     <p className="text-base font-semibold text-neutral-950 dark:text-neutral-50">No orders yet</p>
                     <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Orders you place will show up here.</p>
                     <a href="/" className="mt-4 inline-block text-sm font-medium text-zinc-950 underline-offset-4 hover:underline dark:text-zinc-50">Continue shopping</a>
                  </div>
               )}
               {orders.length > 0 && (
                  <div className="mt-6 space-y-4">
                     {orders.map((order) => (
                        <OrderCard key={order._id} order={order} />
                     ))}
                  </div>
               )}
            </div>
         </div>
         <Footer />
      </>
   );
}
