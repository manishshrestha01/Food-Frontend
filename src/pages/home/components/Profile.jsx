import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Navbar from "../../../global/components/navbar/Navbar";
import Footer from "../../../global/components/navbar/Footer";
import { fetchProfile, logout } from "../../../store/authSlice";

export default function Profile() {
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const { user, token } = useSelector((state) => state.auth);

   useEffect(() => {
      if (token) dispatch(fetchProfile());
   }, [token, dispatch]);

   if (!token) return <Navigate to="/login" replace />;

   const signOut = () => {
      dispatch(logout());
      navigate("/login");
   };

   return (
      <>
      <Navbar />
      <section id="ca-overview" aria-labelledby="ca-overview-title" className="bg-neutral-100 px-4 py-10 md:px-8 md:py-14 dark:bg-neutral-950">
         <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
               <div className="flex min-w-0 items-center gap-4">
                  <img src="https://readymadeui.com/team-4.webp" alt="" className="size-12 shrink-0 rounded-full bg-neutral-100 object-cover object-top outline-1 -outline-offset-1 outline-black/5 sm:size-14 dark:bg-neutral-800" />
                  <div className="min-w-0">
                     <h1 id="ca-overview-title" className="text-2xl font-semibold tracking-tight text-balance text-neutral-950 dark:text-neutral-50">Welcome back, {user?.userName?.split(" ")[0] || "there"}</h1>
                     <p className="mt-1 text-sm text-pretty text-neutral-600 dark:text-neutral-400">{user?.userEmail || "Signed in"}</p>
                  </div>
               </div>
               <button type="button" onClick={signOut} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"><svg className="size-4 text-neutral-600 dark:text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /></svg>Sign out</button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
               <section aria-labelledby="ca-overview-order-title" className="flex flex-col rounded-xl bg-white shadow-xs ring-1 ring-neutral-950/10 md:col-span-2 dark:bg-neutral-900 dark:ring-neutral-800">
                  <div className="p-5 sm:p-6">
                     <div className="flex items-center justify-between gap-4">
                        <h2 id="ca-overview-order-title" className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Latest order</h2>
                        <Link to="/orders" className="group inline-flex items-center gap-1 rounded-sm text-sm font-medium whitespace-nowrap text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-zinc-50 dark:focus-visible:outline-zinc-50">All orders<svg className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></Link>
                     </div>
                     <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-amber-800 ring-1 ring-amber-600/20 ring-inset dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20"><span aria-hidden="true" className="size-1.5 rounded-full bg-amber-500"></span>Out for delivery</span>
                        <p className="text-[13px] text-neutral-600 dark:text-neutral-400"><span className="font-mono text-[13px] text-neutral-950 dark:text-neutral-50">HD-30418</span> · Placed <time dateTime="2026-12-02">Dec 2</time> · <span className="tabular-nums">$214.00</span></p>
                     </div>
                     <p className="mt-4 text-xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">Arriving today by 8 pm</p>
                     <p className="mt-1 text-sm text-pretty text-neutral-600 dark:text-neutral-400">With UPS Ground to 2150 Folsom Street. You'll get a text when the driver is 15 minutes away.</p>
                     <ul role="list" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <li className="flex min-w-0 items-center gap-3">
                           <div className="relative size-16 shrink-0 rounded-lg bg-neutral-100 p-1.5 dark:bg-neutral-800"><img src="https://readymadeui.com/images/product12.webp" alt="" className="size-full object-contain" /></div>
                           <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-50">Pace Runner</p>
                              <p className="text-[13px] text-neutral-600 dark:text-neutral-400">Navy · US 9 · <span className="tabular-nums">$128.00</span></p>
                           </div>
                        </li>
                        <li className="flex min-w-0 items-center gap-3">
                           <div className="relative size-16 shrink-0 rounded-lg bg-neutral-100 p-1.5 dark:bg-neutral-800"><img src="https://readymadeui.com/images/sunglass3.webp" alt="" className="size-full object-contain" /></div>
                           <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-50">Dune sunglasses</p>
                              <p className="text-[13px] text-neutral-600 dark:text-neutral-400">Grey marble · Mirrored · <span className="tabular-nums">$86.00</span></p>
                           </div>
                        </li>
                     </ul>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-3 border-t border-neutral-200 px-5 py-4 sm:px-6 dark:border-neutral-800">
                     <a href="#" className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3.5 text-sm font-medium whitespace-nowrap text-white shadow-xs transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px sm:flex-none dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-50"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg>Track order</a>
                     <a href="#" className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px sm:flex-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50">Order details</a>
                  </div>
               </section>

               <section aria-labelledby="ca-overview-rewards-title" className="flex flex-col rounded-xl bg-white p-5 shadow-xs ring-1 ring-neutral-950/10 sm:p-6 dark:bg-neutral-900 dark:ring-neutral-800">
                  <div className="flex items-center justify-between gap-4">
                     <h2 id="ca-overview-rewards-title" className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Halden Rewards</h2>
                     <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-neutral-950 ring-1 ring-neutral-500/15 ring-inset dark:bg-neutral-800 dark:text-neutral-300 dark:ring-white/10">Silver</span>
                  </div>
                  <p className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 tabular-nums dark:text-neutral-50">1,240<span className="text-base font-medium tracking-normal text-neutral-600 dark:text-neutral-400"> points</span></p>
                  <p className="mt-1 text-sm text-pretty text-neutral-600 dark:text-neutral-400">Worth <span className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">$12.40</span> off your next order.</p>
                  <div className="mt-5">
                     <div className="flex justify-between gap-4 text-[13px] text-neutral-600 dark:text-neutral-400"><span>Silver</span><span>Gold at <span className="tabular-nums">2,000</span></span></div>
                     <div role="progressbar" aria-label="Points towards Gold" aria-valuemin="0" aria-valuemax="2000" aria-valuenow="1240" aria-valuetext="1,240 of 2,000 points" className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                        <div className="h-full w-[62%] rounded-full bg-zinc-950 dark:bg-zinc-50"></div>
                     </div>
                     <p className="mt-2 text-[13px] text-neutral-600 dark:text-neutral-400"><span className="tabular-nums">760</span> points to Gold and free express delivery.</p>
                  </div>
                  <a href="#" className="group mt-auto inline-flex items-center gap-1 self-start rounded-sm pt-5 text-sm font-medium whitespace-nowrap text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-zinc-50 dark:focus-visible:outline-zinc-50">How rewards work<svg className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a>
               </section>

               <section aria-labelledby="ca-overview-address-title" className="flex flex-col rounded-xl bg-white p-5 shadow-xs ring-1 ring-neutral-950/10 sm:p-6 dark:bg-neutral-900 dark:ring-neutral-800">
                  <div className="flex items-center justify-between gap-4">
                     <h2 id="ca-overview-address-title" className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Delivery address</h2>
                     <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-neutral-950 ring-1 ring-neutral-500/15 ring-inset dark:bg-neutral-800 dark:text-neutral-300 dark:ring-white/10">Default</span>
                  </div>
                  <address className="mt-4 text-sm/6 text-neutral-950 not-italic dark:text-neutral-50">
                     <span className="block">Sofia Marques</span>
                     <span className="block">2150 Folsom Street, Apt 4</span>
                     <span className="block">San Francisco, CA 94110</span>
                     <span className="block">United States</span>
                  </address>
                  <a href="#" className="group mt-auto inline-flex items-center gap-1 self-start rounded-sm pt-5 text-sm font-medium whitespace-nowrap text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-zinc-50 dark:focus-visible:outline-zinc-50">Manage addresses<svg className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a>
               </section>

               <section aria-labelledby="ca-overview-payment-title" className="flex flex-col rounded-xl bg-white p-5 shadow-xs ring-1 ring-neutral-950/10 sm:p-6 dark:bg-neutral-900 dark:ring-neutral-800">
                  <div className="flex items-center justify-between gap-4">
                     <h2 id="ca-overview-payment-title" className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Payment</h2>
                     <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-neutral-950 ring-1 ring-neutral-500/15 ring-inset dark:bg-neutral-800 dark:text-neutral-300 dark:ring-white/10">Default</span>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                     <span className="flex h-8 w-12 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-950 ring-1 ring-neutral-950/5 ring-inset dark:bg-neutral-800 dark:text-neutral-50 dark:ring-white/5"><svg className="h-7 w-10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" /></svg></span>
                     <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-950 dark:text-neutral-50">Visa ending in <span className="tabular-nums">4242</span></p>
                        <p className="text-[13px] text-neutral-600 dark:text-neutral-400">Expires <span className="tabular-nums">09/2028</span></p>
                     </div>
                  </div>
                  <p className="mt-4 text-[13px] text-neutral-600 dark:text-neutral-400">Also saved: PayPal and 1 other card.</p>
                  <a href="#" className="group mt-auto inline-flex items-center gap-1 self-start rounded-sm pt-5 text-sm font-medium whitespace-nowrap text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-zinc-50 dark:focus-visible:outline-zinc-50">Payment methods<svg className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a>
               </section>

               <section aria-labelledby="ca-overview-details-title" className="flex flex-col rounded-xl bg-white p-5 shadow-xs ring-1 ring-neutral-950/10 sm:p-6 dark:bg-neutral-900 dark:ring-neutral-800">
                  <h2 id="ca-overview-details-title" className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Your details</h2>
                  <dl className="mt-4 space-y-3 text-sm">
                     <div>
                        <dt className="text-[13px] text-neutral-600 dark:text-neutral-400">Email</dt>
                        <dd className="flex min-w-0 text-neutral-950 dark:text-neutral-50"><span className="truncate">{user?.userEmail || "—"}</span></dd>
                     </div>
                     <div>
                        <dt className="text-[13px] text-neutral-600 dark:text-neutral-400">Phone</dt>
                        <dd className="text-neutral-950 tabular-nums dark:text-neutral-50">{user?.userPhonenNumber || "—"}</dd>
                     </div>
                  </dl>
                  <a href="#" className="group mt-auto inline-flex items-center gap-1 self-start rounded-sm pt-5 text-sm font-medium whitespace-nowrap text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-zinc-50 dark:focus-visible:outline-zinc-50">Account details<svg className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a>
               </section>

               <nav aria-label="More in your account" className="overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-neutral-950/10 md:col-span-2 lg:col-span-3 dark:bg-neutral-900 dark:ring-neutral-800">
                  <ul role="list" className="grid grid-cols-1 divide-y divide-neutral-200 lg:grid-cols-3 lg:divide-x lg:divide-y-0 dark:divide-neutral-800">
                     <li>
                        <a href="#" className="group flex h-full items-center gap-3 p-4 transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none sm:p-5 dark:hover:bg-neutral-800/50 dark:focus-visible:outline-zinc-50">
                           <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /></svg></span>
                           <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-neutral-950 dark:text-neutral-50">Wishlist</span><span className="block text-[13px] text-neutral-600 dark:text-neutral-400">6 saved items</span></span>
                           <svg className="size-4 shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                        </a>
                     </li>
                     <li>
                        <a href="#" className="group flex h-full items-center gap-3 p-4 transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none sm:p-5 dark:hover:bg-neutral-800/50 dark:focus-visible:outline-zinc-50">
                           <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" /></svg></span>
                           <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-neutral-950 dark:text-neutral-50">Returns</span><span className="block text-[13px] text-neutral-600 dark:text-neutral-400">Free within 30 days</span></span>
                           <svg className="size-4 shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                        </a>
                     </li>
                     <li>
                        <a href="#" className="group flex h-full items-center gap-3 p-4 transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none sm:p-5 dark:hover:bg-neutral-800/50 dark:focus-visible:outline-zinc-50">
                           <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" /></svg></span>
                           <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-neutral-950 dark:text-neutral-50">Help</span><span className="block text-[13px] text-neutral-600 dark:text-neutral-400">Chat with us, 8 am to 8 pm PT</span></span>
                           <svg className="size-4 shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                        </a>
                     </li>
                  </ul>
               </nav>
            </div>
         </div>
      </section>
      <Footer />
      </>
   );
}