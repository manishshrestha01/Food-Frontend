import { useEffect, useRef, useState } from "react";

// The reviews, most helpful first. The first 4 show; Show more brings the rest.
const REVIEWS = [
   { id: "pr-sum-r1", name: "Sophie Laurent", photo: "https://readymadeui.com/team-3.webp", verified: true, facts: [["Colour", "Slate"], ["Used for", "Cycling to work"]], rating: 5, date: "2026-10-18", dateText: "Oct 18, 2026", title: "Fits a 16-inch laptop and still closes flat", body: ["I carry a 16-inch laptop, its charger and lunch on a 40-minute bike commute. The sleeve is padded at the bottom, so the laptop never takes the knock when I put the bag down.", "Six weeks in, the straps haven’t stretched and both zips still run smoothly."], helpful: 48 },
   { id: "pr-sum-r2", name: "Kenji Watanabe", initials: "KW", verified: true, facts: [["Colour", "Black"], ["Used for", "Train commute"]], rating: 4, date: "2026-10-09", dateText: "Oct 9, 2026", title: "Comfortable all day, side pocket is tight", body: ["The back panel breathes better than my old bag, and with the chest strap done up the weight sits high. My one complaint: the side pocket takes a 500 ml bottle but not my 750 ml one."], helpful: 31, reply: { date: "2026-10-10", dateText: "Oct 10, 2026", text: "Thanks, Kenji. The side pocket fits bottles up to 7.5 cm across. We’ve widened it on the 2027 bag, due in March, and we’ll email you when it’s in stock." } },
   { id: "pr-sum-r3", name: "Lucía Fernández", photo: "https://readymadeui.com/team-4.webp", verified: true, facts: [["Colour", "Olive"], ["Used for", "Walking to work"]], rating: 5, date: "2026-09-27", dateText: "Sep 27, 2026", title: "Kept my laptop dry in a downpour", body: ["I was caught in twenty minutes of heavy rain on the walk to the office. Water beaded off the outside and everything inside stayed dry, even the paper notebook in the front pocket."], helpful: 26 },
   { id: "pr-sum-r4", name: "Tom Becker", photo: "https://readymadeui.com/team-1.webp", verified: true, facts: [["Colour", "Slate"], ["Used for", "Office and gym"]], rating: 2, date: "2026-09-15", dateText: "Sep 15, 2026", title: "Zip pull snapped after three months", body: ["I liked this bag until the main zip pull broke off in week twelve. The bag itself still looks new. Two stars, because support sent a replacement pull within a week."], helpful: 19, reply: { date: "2026-09-16", dateText: "Sep 16, 2026", text: "We’re sorry, Tom. Zip pulls are covered by the 5-year warranty, and since August every bag ships with metal pulls instead of the moulded ones. If it happens again, reply to your order email and we’ll send a new one." } },
   { id: "pr-sum-r5", name: "Amara Okafor", initials: "AO", verified: true, facts: [["Colour", "Black"], ["Used for", "Short trips"]], rating: 5, date: "2026-09-03", dateText: "Sep 3, 2026", title: "Light enough for a weekend away", body: ["Took it to Lisbon for three nights as my only bag. It fitted under the plane seat with two outfits, a wash bag and a tablet, and the luggage strap slid over my suitcase handle on the way home."], helpful: 12 },
   { id: "pr-sum-r6", name: "Mateus Silva", photo: "https://readymadeui.com/team-5.webp", verified: true, facts: [["Colour", "Olive"], ["Used for", "University"]], rating: 3, date: "2026-08-28", dateText: "Aug 28, 2026", title: "Well made, too many small pockets", body: ["Sturdy and comfortable, but I lose things in the eight inside pockets. I’d trade half of them for one bigger zipped pocket for a jumper."], helpful: 7 },
];

// Helpful: a toggle that adds the reader's vote to the count once, and takes it back.
function Helpful({ count }) {
   const [pressed, setPressed] = useState(false);
   return (
      <button type="button" data-helpful={count} aria-pressed={pressed ? "true" : "false"} onClick={() => setPressed(!pressed)} className="group/help inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-[13px] font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px aria-pressed:bg-neutral-100 motion-reduce:transition-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50 dark:aria-pressed:bg-neutral-800"><svg className="size-4 shrink-0 group-aria-pressed/help:fill-current" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" /><path d="M7 10v12" /></svg><span>Helpful (<span data-count="" className="tabular-nums">{count + (pressed ? 1 : 0)}</span>)</span></button>
   );
}

// A star row read as "4 out of 5 stars".
function Stars({ rating }) {
   return (
      <div role="img" aria-label={`${rating} out of 5 stars`} className="flex w-max shrink-0 gap-0.5">
         {[1, 2, 3, 4, 5].map((n) => (
            <svg key={n} className={n <= rating ? "size-4 shrink-0 fill-[#ffc107] text-[#ffc107]" : "size-4 shrink-0 fill-neutral-200 text-neutral-200 dark:fill-neutral-700 dark:text-neutral-700"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg>
         ))}
      </div>
   );
}

// A review: the buyer and what they bought, then the stars, title, words, the Helpful toggle and the shop's reply.
function Review({ review, reviewRef }) {
   return (
      <article ref={reviewRef} id={reviewRef ? "pr-sum-next" : undefined} tabIndex={reviewRef ? "-1" : undefined} aria-labelledby={`${review.id}-title`} className={reviewRef ? "scroll-mt-8 focus:outline-hidden @container" : "@container"}>
         <div className="grid gap-4 @2xl:grid-cols-[12rem_minmax(0,1fr)] @2xl:gap-10">
            <div className="min-w-0">
               <div className="flex min-w-0 items-center gap-3">
                  {review.photo ? <img src={review.photo} alt="" className="size-10 shrink-0 rounded-full bg-neutral-100 object-cover dark:bg-neutral-800" /> : <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-sm font-medium text-neutral-950 dark:bg-neutral-800 dark:text-neutral-300">{review.initials}</span>}
                  <div className="min-w-0">
                     <p className="text-sm font-medium text-neutral-950 dark:text-neutral-50">{review.name}</p>
                     {review.verified ? <p className="inline-flex items-center gap-1 text-[13px] font-medium whitespace-nowrap text-green-700 dark:text-green-400"><svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" /><path d="m16 9-5.5 5.5L8 12" /></svg>Verified buyer</p> : <p className="text-[13px] text-neutral-600 dark:text-neutral-400">Not verified</p>}
                  </div>
               </div>
               <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-neutral-600 @2xl:mt-4 @2xl:flex-col @2xl:gap-y-1.5 dark:text-neutral-400">
                  {review.facts.map(([term, value]) => (
                     <div key={term} className="flex gap-1"><dt>{term}:</dt><dd className="text-neutral-950 dark:text-neutral-50">{value}</dd></div>
                  ))}
               </dl>
            </div>
            <div className="min-w-0">
               <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars rating={review.rating} />
                  <time dateTime={review.date} className="text-[13px] text-neutral-600 dark:text-neutral-400">{review.dateText}</time>
               </div>
               <h3 id={`${review.id}-title`} className="mt-3 text-base font-semibold text-balance text-neutral-950 dark:text-neutral-50">{review.title}</h3>
               <div className="mt-2 space-y-3 text-[15px]/6 text-pretty text-neutral-950 dark:text-neutral-300">
                  {review.body.map((text) => (
                     <p key={text}>{text}</p>
                  ))}
               </div>
               <div className="mt-5"><Helpful count={review.helpful} /></div>
               {review.reply && (
                  <div className="mt-5 rounded-xl bg-neutral-100 p-4 sm:p-5 dark:bg-neutral-900">
                     <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-md bg-neutral-950 text-white dark:bg-neutral-50 dark:text-neutral-950"><svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" /><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" /><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" /></svg></span>
                        <p className="text-sm font-medium text-neutral-950 dark:text-neutral-50">Reply from Northwind</p>
                        <span className="inline-flex items-center rounded-md bg-white px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-neutral-950 ring-1 ring-neutral-950/10 ring-inset dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-700">Shop</span>
                        <time dateTime={review.reply.date} className="text-[13px] text-neutral-600 sm:ml-auto dark:text-neutral-400">{review.reply.dateText}</time>
                     </div>
                     <p className="mt-2 text-sm/6 text-pretty text-neutral-950 dark:text-neutral-300">{review.reply.text}</p>
                  </div>
               )}
            </div>
         </div>
      </article>
   );
}

export default function RatingSummaryAndReviews() {
   // idle, busy (fetching the next reviews) or done (all of this demo's reviews show)
   const [more, setMore] = useState("idle");
   const nextRef = useRef(null);
   const timer = useRef(null);
   useEffect(() => () => clearTimeout(timer.current), []);
   // Focus moves to the first new review so reading carries on from there.
   useEffect(() => {
      if (more === "done") nextRef.current?.focus();
   }, [more]);
   // Show more: the button works at the same width, then the next reviews appear and the count is
   // read out. (A real shop fetches the next page here; this demo has two more to show.)
   const showMore = () => {
      if (more !== "idle") return;
      setMore("busy");
      timer.current = setTimeout(() => setMore("done"), 700);
   };
   const done = more === "done";

   return (
      <section id="pr-sum" aria-labelledby="pr-sum-title" className="bg-white px-4 py-16 md:px-8 md:py-24 dark:bg-neutral-950">
         <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[22rem_minmax(0,1fr)] xl:gap-24">
            <div className="lg:sticky lg:top-8 lg:self-start">
               <h2 id="pr-sum-title" className="text-2xl font-semibold tracking-tight text-balance text-neutral-950 sm:text-3xl dark:text-neutral-50">Customer reviews</h2>
               <p className="mt-2 text-[15px]/6 text-pretty text-neutral-600 dark:text-neutral-400">Northwind Commuter Backpack, 22 L</p>
               <div className="mt-8 grid gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-12 lg:grid-cols-1 lg:gap-8">
                  <div>
                     <div className="flex items-center gap-4">
                        <p className="text-5xl font-semibold tracking-tight text-neutral-950 tabular-nums dark:text-neutral-50">4.6</p>
                        <div>
                        <div role="img" aria-label="4.6 out of 5 stars" className="relative w-max">
                           <div className="flex w-max shrink-0 gap-0.5"><svg className="size-5 shrink-0 fill-neutral-200 text-neutral-200 dark:fill-neutral-700 dark:text-neutral-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-neutral-200 text-neutral-200 dark:fill-neutral-700 dark:text-neutral-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-neutral-200 text-neutral-200 dark:fill-neutral-700 dark:text-neutral-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-neutral-200 text-neutral-200 dark:fill-neutral-700 dark:text-neutral-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-neutral-200 text-neutral-200 dark:fill-neutral-700 dark:text-neutral-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg></div>
                           <div className="absolute inset-y-0 left-0 flex w-[92%] gap-0.5 overflow-hidden"><svg className="size-5 shrink-0 fill-[#ffc107] text-[#ffc107]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-[#ffc107] text-[#ffc107]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-[#ffc107] text-[#ffc107]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-[#ffc107] text-[#ffc107]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg><svg className="size-5 shrink-0 fill-[#ffc107] text-[#ffc107]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg></div>
                        </div>
                           <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Based on <span className="tabular-nums">1,248</span> reviews</p>
                        </div>
                     </div>
                     <p className="mt-4 flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400"><svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" /><path d="M7 10v12" /></svg><span><span className="font-medium text-neutral-950 tabular-nums dark:text-neutral-50">93%</span> would recommend it</span></p>
                  </div>
               <ul role="list" aria-label="Reviews by rating" className="space-y-2.5">
                  <li className="flex items-center gap-3 text-sm">
                     <span className="w-14 shrink-0 font-medium whitespace-nowrap text-neutral-950 dark:text-neutral-50">5 stars</span>
                     <span aria-hidden="true" className="h-2 min-w-0 grow overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"><span className="block h-full w-[73%] rounded-full bg-zinc-950 dark:bg-zinc-50"></span></span>
                     <span className="w-10 shrink-0 text-right text-neutral-600 tabular-nums dark:text-neutral-400">912<span className="sr-only"> reviews</span></span>
                  </li>
                  <li className="flex items-center gap-3 text-sm">
                     <span className="w-14 shrink-0 font-medium whitespace-nowrap text-neutral-950 dark:text-neutral-50">4 stars</span>
                     <span aria-hidden="true" className="h-2 min-w-0 grow overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"><span className="block h-full w-[17%] rounded-full bg-zinc-950 dark:bg-zinc-50"></span></span>
                     <span className="w-10 shrink-0 text-right text-neutral-600 tabular-nums dark:text-neutral-400">214<span className="sr-only"> reviews</span></span>
                  </li>
                  <li className="flex items-center gap-3 text-sm">
                     <span className="w-14 shrink-0 font-medium whitespace-nowrap text-neutral-950 dark:text-neutral-50">3 stars</span>
                     <span aria-hidden="true" className="h-2 min-w-0 grow overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"><span className="block h-full w-[5%] rounded-full bg-zinc-950 dark:bg-zinc-50"></span></span>
                     <span className="w-10 shrink-0 text-right text-neutral-600 tabular-nums dark:text-neutral-400">62<span className="sr-only"> reviews</span></span>
                  </li>
                  <li className="flex items-center gap-3 text-sm">
                     <span className="w-14 shrink-0 font-medium whitespace-nowrap text-neutral-950 dark:text-neutral-50">2 stars</span>
                     <span aria-hidden="true" className="h-2 min-w-0 grow overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"><span className="block h-full w-[2.5%] rounded-full bg-zinc-950 dark:bg-zinc-50"></span></span>
                     <span className="w-10 shrink-0 text-right text-neutral-600 tabular-nums dark:text-neutral-400">31<span className="sr-only"> reviews</span></span>
                  </li>
                  <li className="flex items-center gap-3 text-sm">
                     <span className="w-14 shrink-0 font-medium whitespace-nowrap text-neutral-950 dark:text-neutral-50">1 star</span>
                     <span aria-hidden="true" className="h-2 min-w-0 grow overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"><span className="block h-full w-[2.3%] rounded-full bg-zinc-950 dark:bg-zinc-50"></span></span>
                     <span className="w-10 shrink-0 text-right text-neutral-600 tabular-nums dark:text-neutral-400">29<span className="sr-only"> reviews</span></span>
                  </li>
               </ul>
               </div>
               <div className="mt-10 border-t border-neutral-200 pt-8 dark:border-neutral-800">
                  <h3 className="text-base font-semibold text-balance text-neutral-950 dark:text-neutral-50">Own this backpack?</h3>
                  <p className="mt-1 text-sm text-pretty text-neutral-600 dark:text-neutral-400">Tell other commuters how it carries and how it has held up.</p>
                  <a href="/write-review" className="mt-5 inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"><svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" /></svg>Write a review</a>
               </div>
            </div>

            <div className="min-w-0">
               <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-neutral-200 pb-4 dark:border-neutral-800">
                  <h3 className="text-base font-semibold text-balance text-neutral-950 dark:text-neutral-50">Most helpful first</h3>
                  <p className="text-[13px] text-neutral-600 dark:text-neutral-400">From buyers whose orders we could match</p>
               </div>
               <ul role="list" id="pr-sum-list" className="mt-8">
                  {REVIEWS.map((review, i) => (
                     <li key={review.id} hidden={i >= 4 && !done} className="border-t border-neutral-200 py-8 first:border-t-0 first:pt-0 dark:border-neutral-800">
                        <Review review={review} reviewRef={i === 4 ? nextRef : undefined} />
                     </li>
                  ))}
               </ul>
               <div className="flex flex-col items-center gap-4 border-t border-neutral-200 pt-8 sm:flex-row sm:justify-between dark:border-neutral-800">
                  <p id="pr-sum-status" role="status" className="text-[13px] text-neutral-600 dark:text-neutral-400">Showing <span id="pr-sum-shown" className="tabular-nums">{done ? REVIEWS.length : 4}</span> of <span className="tabular-nums">1,248</span> reviews</p>
                  <button type="button" id="pr-sum-more" aria-controls="pr-sum-list" onClick={showMore} hidden={done} aria-busy={more === "busy" ? "true" : undefined} className="group inline-grid h-10 cursor-pointer place-items-center items-center justify-center gap-2 rounded-lg bg-neutral-100 px-4 text-sm font-medium whitespace-nowrap text-neutral-950 transition-colors duration-150 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-full dark:bg-neutral-800 dark:text-neutral-50 dark:hover:bg-neutral-700 dark:focus-visible:outline-zinc-50">
                     <span className="col-start-1 row-start-1 flex items-center gap-2 group-aria-busy:invisible">Show more reviews</span>
                     <span className="invisible col-start-1 row-start-1 flex items-center gap-2 group-aria-busy:visible"><svg className="size-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>Loading…</span>
                  </button>
               </div>
            </div>
         </div>
      </section>
   );
}