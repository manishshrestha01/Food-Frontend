import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { createReview, fetchSingleProduct } from "../../../store/productSlice";

const WORDS = ["Choose 1 to 5 stars", "Poor", "Fair", "Good", "Very good", "Excellent"];
const LIMIT = 10 * 1024 * 1024;
const MAX = 4;
const left = (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "character" : "characters"} left`;

export default function WriteAReview() {
   const { id: productId } = useParams();
   const dispatch = useDispatch();
   const { selectedProduct: product } = useSelector((state) => state.product);
   const [submitError, setSubmitError] = useState("");
   useEffect(() => {
      if (productId) dispatch(fetchSingleProduct(productId));
   }, [dispatch, productId]);
   // The chosen star, and the one under the pointer while it hovers (0 = none).
   const [rating, setRating] = useState(0);
   const [hover, setHover] = useState(0);
   // Which fields show their error line.
   const [errors, setErrors] = useState({});
   const [length, setLength] = useState(0);
   // What screen readers hear once typing pauses.
   const [live, setLive] = useState("");
   const [photos, setPhotos] = useState([]);
   const [photosError, setPhotosError] = useState("");
   const [dragging, setDragging] = useState(false);
   // form, busy (submitting) or done (the thank-you)
   const [step, setStep] = useState("form");
   const [shownName, setShownName] = useState("Maya O.");
   const nameRef = useRef(null);
   const fileRef = useRef(null);
   const listRef = useRef(null);
   const doneRef = useRef(null);
   const starRefs = useRef([]);
   const focusing = useRef(false);
   const removed = useRef(null);
   const edited = useRef(false);
   const timer = useRef(null);
   const pause = useRef(null);
   useEffect(() => () => {
      clearTimeout(timer.current);
      clearTimeout(pause.current);
   }, []);
   useEffect(() => {
      if (step === "done") doneRef.current?.focus();
      else if (step === "form" && edited.current) {
         edited.current = false;
         starRefs.current[Math.max(rating, 1) - 1]?.focus();
      }
   }, [step]);
   // After a photo is removed, focus stays in the list on the photo that took its place, or goes
   // back to the picker.
   useEffect(() => {
      if (removed.current === null) return;
      const buttons = listRef.current?.querySelectorAll("[data-remove]") || [];
      (buttons[Math.min(removed.current, buttons.length - 1)] || fileRef.current)?.focus();
      removed.current = null;
   }, [photos]);

   const mark = (key, ok) => setErrors((now) => ({ ...now, [key]: !ok }));
   // Native validation stays on: an empty field shows its line in place of the browser's bubble,
   // and focus goes to the first one that is wrong.
   const onInvalid = (key) => (event) => {
      event.preventDefault();
      mark(key, false);
      if (!focusing.current) {
         focusing.current = true;
         event.target.focus();
         setTimeout(() => { focusing.current = false; });
      }
   };
   // Checked when you leave the field (once you have typed), and live while it is wrong.
   const onBlur = (key) => (event) => {
      if (event.target.value) mark(key, event.target.validity.valid);
   };
   const onChange = (key) => (event) => {
      if (errors[key]) mark(key, event.target.validity.valid);
   };
   const choose = (n) => {
      setRating(n);
      mark("rating", true);
   };
   // The count says how many characters are left; screen readers hear it once typing pauses.
   const onBody = (event) => {
      onChange("body")(event);
      const n = 2000 - event.target.value.length;
      setLength(event.target.value.length);
      clearTimeout(pause.current);
      pause.current = setTimeout(() => setLive(left(n)), 1000);
   };

   // Photos: picked or dropped, checked for type, size and count, shown with a way to remove each.
   const add = (picked) => {
      let problem = "";
      const next = [...photos];
      for (const file of picked) {
         if (!/^image\/(jpeg|png|webp)$/.test(file.type)) problem = `${file.name} isn’t a JPG, PNG or WebP photo. Choose another file.`;
         else if (file.size > LIMIT) problem = `${file.name} is over 10 MB. Choose a smaller photo.`;
         else if (next.length >= MAX) problem = "You can add 4 photos. Remove one to add another.";
         else next.push({ name: file.name, url: URL.createObjectURL(file) });
      }
      setPhotosError(problem);
      setPhotos(next);
   };
   const remove = (i) => {
      URL.revokeObjectURL(photos[i].url);
      removed.current = i;
      setPhotosError("");
      setPhotos(photos.filter((p, j) => j !== i));
   };
   const onDrag = (event) => {
      event.preventDefault();
      setDragging(true);
   };
   const onDrop = (event) => {
      event.preventDefault();
      setDragging(false);
      add([...event.dataTransfer.files]);
   };

   // Submitting: the button works at the same width, then the thank-you takes the form's place and
   // takes focus. Edit your review brings the form back as it was.
   const onSubmit = async (event) => {
      event.preventDefault();
      if (step !== "form") return;
      if (!productId) {
         setSubmitError("Open a product page and choose Write a review.");
         return;
      }
      const form = event.currentTarget;
      const title = form.elements.title?.value.trim() ?? "";
      const body = form.elements.review?.value.trim() ?? "";
      setSubmitError("");
      setStep("busy");
      const result = await dispatch(
         createReview({
            productId,
            rating,
            comment: title ? `${title}\n\n${body}` : body,
         }),
      );
      if (result?.ok) {
         setShownName(nameRef.current?.value.trim() || "You");
         setStep("done");
      } else {
         setSubmitError(result?.message || "Could not post your review. Try again.");
         setStep("form");
      }
   };
   const edit = () => {
      edited.current = true;
      setStep("form");
   };
   const done = step === "done";
   const lit = hover || rating;

   return (
      <section id="pr-write" aria-labelledby="pr-write-title" className="bg-neutral-100 px-4 py-16 md:px-8 md:py-24 dark:bg-neutral-950">
         <div className="mx-auto grid max-w-2xl grid-cols-[minmax(0,1fr)] gap-10 lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12">
            <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-neutral-950/10 sm:p-8 dark:bg-neutral-900 dark:ring-neutral-800">
               <form id="pr-write-form" onSubmit={onSubmit} hidden={done}>
                  <h1 id="pr-write-title" className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">Write a review</h1>
                  <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Your review helps other runners choose. It takes about two minutes.</p>
                  <div className="mt-6 flex items-center gap-4 rounded-xl bg-neutral-100 p-3 dark:bg-neutral-800">
                     <div className="size-14 shrink-0 rounded-lg bg-white p-1.5 shadow-xs ring-1 ring-neutral-950/5 dark:bg-neutral-700 dark:ring-white/5">
                        <img src={product?.productImage || "https://readymadeui.com/images/product12.webp"} alt={product?.productName || "Product"} onError={(e) => { e.currentTarget.src = "https://readymadeui.com/images/product12.webp"; }} className="size-full object-contain" />
                     </div>
                     <div className="min-w-0 text-sm">
                        <p className="font-medium text-neutral-950 dark:text-neutral-50">{product?.productName || "Product"}</p>
                        <p className="text-neutral-600 capitalize dark:text-neutral-400">{product?.productStatus || ""}</p>
                     </div>
                  </div>

                  <div className="mt-8 space-y-6">
                     <fieldset aria-describedby="pr-write-rating-error">
                        <legend className="mb-1.5 block text-sm font-medium text-neutral-950 dark:text-neutral-50">Overall rating</legend>
                        <div id="pr-write-stars" onPointerLeave={() => setHover(0)} className="-ml-1 flex flex-wrap items-center">
                           <label onPointerEnter={() => setHover(1)} className="relative flex size-10 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 dark:has-focus-visible:outline-zinc-50"><input ref={(el) => { starRefs.current[0] = el; }} type="radio" name="rating" value="1" required checked={rating === 1} onChange={() => choose(1)} onInvalid={onInvalid("rating")} aria-invalid={errors.rating ? "true" : undefined} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" /><span className="sr-only">1 star</span><svg data-on={lit >= 1 ? "" : undefined} className="pointer-events-none size-8 fill-neutral-100 text-neutral-500 transition-colors duration-150 data-on:fill-[#ffc107] data-on:text-[#ffc107] motion-reduce:transition-none dark:fill-neutral-800 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg></label>
                           <label onPointerEnter={() => setHover(2)} className="relative flex size-10 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 dark:has-focus-visible:outline-zinc-50"><input ref={(el) => { starRefs.current[1] = el; }} type="radio" name="rating" value="2" required checked={rating === 2} onChange={() => choose(2)} onInvalid={onInvalid("rating")} aria-invalid={errors.rating ? "true" : undefined} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" /><span className="sr-only">2 stars</span><svg data-on={lit >= 2 ? "" : undefined} className="pointer-events-none size-8 fill-neutral-100 text-neutral-500 transition-colors duration-150 data-on:fill-[#ffc107] data-on:text-[#ffc107] motion-reduce:transition-none dark:fill-neutral-800 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg></label>
                           <label onPointerEnter={() => setHover(3)} className="relative flex size-10 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 dark:has-focus-visible:outline-zinc-50"><input ref={(el) => { starRefs.current[2] = el; }} type="radio" name="rating" value="3" required checked={rating === 3} onChange={() => choose(3)} onInvalid={onInvalid("rating")} aria-invalid={errors.rating ? "true" : undefined} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" /><span className="sr-only">3 stars</span><svg data-on={lit >= 3 ? "" : undefined} className="pointer-events-none size-8 fill-neutral-100 text-neutral-500 transition-colors duration-150 data-on:fill-[#ffc107] data-on:text-[#ffc107] motion-reduce:transition-none dark:fill-neutral-800 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg></label>
                           <label onPointerEnter={() => setHover(4)} className="relative flex size-10 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 dark:has-focus-visible:outline-zinc-50"><input ref={(el) => { starRefs.current[3] = el; }} type="radio" name="rating" value="4" required checked={rating === 4} onChange={() => choose(4)} onInvalid={onInvalid("rating")} aria-invalid={errors.rating ? "true" : undefined} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" /><span className="sr-only">4 stars</span><svg data-on={lit >= 4 ? "" : undefined} className="pointer-events-none size-8 fill-neutral-100 text-neutral-500 transition-colors duration-150 data-on:fill-[#ffc107] data-on:text-[#ffc107] motion-reduce:transition-none dark:fill-neutral-800 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg></label>
                           <label onPointerEnter={() => setHover(5)} className="relative flex size-10 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 dark:has-focus-visible:outline-zinc-50"><input ref={(el) => { starRefs.current[4] = el; }} type="radio" name="rating" value="5" required checked={rating === 5} onChange={() => choose(5)} onInvalid={onInvalid("rating")} aria-invalid={errors.rating ? "true" : undefined} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" /><span className="sr-only">5 stars</span><svg data-on={lit >= 5 ? "" : undefined} className="pointer-events-none size-8 fill-neutral-100 text-neutral-500 transition-colors duration-150 data-on:fill-[#ffc107] data-on:text-[#ffc107] motion-reduce:transition-none dark:fill-neutral-800 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg></label>
                           <p id="pr-write-rating-word" aria-hidden="true" className="ml-3 text-sm whitespace-nowrap text-neutral-600 dark:text-neutral-400">{WORDS[lit]}</p>
                        </div>
                        <div className="mt-1.5 flex min-h-5 items-start justify-between gap-4 text-[13px]">
                           <p id="pr-write-rating-error" hidden={!errors.rating} className="flex min-w-0 items-center gap-1.5 text-red-700 dark:text-red-400"><svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>Choose a star rating.</p>
                        </div>
                     </fieldset>

                     <fieldset>
                        <legend className="mb-1.5 flex w-full items-baseline justify-between gap-4 text-sm font-medium text-neutral-950 dark:text-neutral-50">How did they fit? <span className="text-[13px] font-normal text-neutral-600 dark:text-neutral-400">Optional</span></legend>
                        <div className="flex flex-wrap gap-2">
                           <label className="relative inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 transition-colors duration-150 hover:bg-neutral-50 has-checked:border-neutral-950 has-checked:bg-neutral-950 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 motion-reduce:transition-none dark:border-neutral-700 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:has-checked:border-neutral-50 dark:has-checked:bg-neutral-50 dark:has-checked:text-neutral-950 dark:has-focus-visible:outline-zinc-50"><input type="radio" name="fit" value="small" className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" />Runs small</label>
                           <label className="relative inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 transition-colors duration-150 hover:bg-neutral-50 has-checked:border-neutral-950 has-checked:bg-neutral-950 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 motion-reduce:transition-none dark:border-neutral-700 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:has-checked:border-neutral-50 dark:has-checked:bg-neutral-50 dark:has-checked:text-neutral-950 dark:has-focus-visible:outline-zinc-50"><input type="radio" name="fit" value="true" className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" />True to size</label>
                           <label className="relative inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 transition-colors duration-150 hover:bg-neutral-50 has-checked:border-neutral-950 has-checked:bg-neutral-950 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 motion-reduce:transition-none dark:border-neutral-700 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:has-checked:border-neutral-50 dark:has-checked:bg-neutral-50 dark:has-checked:text-neutral-950 dark:has-focus-visible:outline-zinc-50"><input type="radio" name="fit" value="large" className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg" />Runs large</label>
                        </div>
                     </fieldset>

                     <div>
                        <label htmlFor="pr-write-headline" className="mb-1.5 block text-sm font-medium text-neutral-950 dark:text-neutral-50">Review title</label>
                        <input id="pr-write-headline" onInvalid={onInvalid("headline")} onBlur={onBlur("headline")} onChange={onChange("headline")} aria-invalid={errors.headline ? "true" : undefined} aria-describedby={errors.headline ? "pr-write-headline-error" : undefined} name="title" type="text" maxLength="80" required placeholder="Light, and good for long runs" className="block h-10 w-full rounded-lg bg-neutral-100 px-3 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 placeholder:text-neutral-600 hover:outline-neutral-300 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 aria-[invalid=true]:outline-red-600 dark:bg-neutral-900 dark:text-neutral-50 dark:outline-neutral-700 dark:placeholder:text-neutral-400 dark:hover:outline-neutral-600 dark:focus:outline-zinc-50 dark:aria-[invalid=true]:outline-red-500" />
                        <div className="mt-1.5 flex min-h-5 items-start justify-between gap-4 text-[13px]">
                           <p id="pr-write-headline-error" hidden={!errors.headline} className="flex min-w-0 items-center gap-1.5 text-red-700 dark:text-red-400"><svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>Give your review a title.</p>
                        </div>
                     </div>

                     <div>
                        <label htmlFor="pr-write-body" className="mb-1.5 block text-sm font-medium text-neutral-950 dark:text-neutral-50">Your review</label>
                        <p id="pr-write-body-hint" className="-mt-0.5 mb-2 text-[13px] text-pretty text-neutral-600 dark:text-neutral-400">How do they fit and feel, where do you run in them, and how have they held up?</p>
                        <textarea id="pr-write-body" name="review" rows="6" maxLength="2000" required placeholder="I run 30 km a week on roads and park paths. After six weeks…" onInvalid={onInvalid("body")} onBlur={onBlur("body")} onChange={onBody} aria-invalid={errors.body ? "true" : undefined} aria-describedby={errors.body ? "pr-write-body-hint pr-write-body-error pr-write-body-limit" : "pr-write-body-hint pr-write-body-limit"} className="block w-full resize-y rounded-lg bg-neutral-100 px-3 py-2 text-sm/6 text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 placeholder:text-neutral-600 hover:outline-neutral-300 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 aria-[invalid=true]:outline-red-600 dark:bg-neutral-900 dark:text-neutral-50 dark:outline-neutral-700 dark:placeholder:text-neutral-400 dark:hover:outline-neutral-600 dark:focus:outline-zinc-50 dark:aria-[invalid=true]:outline-red-500" />
                        <div className="mt-1.5 flex min-h-5 items-start justify-between gap-4 text-[13px]">
                           <p id="pr-write-body-error" hidden={!errors.body} className="flex min-w-0 items-center gap-1.5 text-red-700 dark:text-red-400"><svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>Write your review.</p>
                           <p id="pr-write-body-count" aria-hidden="true" className="ml-auto shrink-0 text-neutral-600 tabular-nums dark:text-neutral-400">{left(2000 - length)}</p>
                        </div>
                        <p id="pr-write-body-limit" className="sr-only">Up to 2,000 characters.</p>
                        <p id="pr-write-body-live" role="status" className="sr-only">{live}</p>
                     </div>

                     <div>
                        <p id="pr-write-photos-label" className="mb-1.5 flex items-baseline justify-between gap-4 text-sm font-medium text-neutral-950 dark:text-neutral-50">Photos <span className="text-[13px] font-normal text-neutral-600 dark:text-neutral-400">Optional</span></p>
                        <label id="pr-write-drop" data-dragging={dragging ? "" : undefined} onDragEnter={onDrag} onDragOver={onDrag} onDragLeave={() => setDragging(false)} onDrop={onDrop} className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-neutral-300 px-6 py-6 text-center transition-colors duration-150 hover:bg-neutral-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-zinc-950 data-dragging:border-neutral-950 data-dragging:bg-neutral-50 motion-reduce:transition-none dark:border-neutral-700 dark:hover:bg-neutral-800 dark:has-focus-visible:outline-zinc-50 dark:data-dragging:border-neutral-50 dark:data-dragging:bg-neutral-800">
                           <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"><svg className="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 5h6" /><path d="M19 2v6" /><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /><circle cx="9" cy="9" r="2" /></svg></span>
                           <span className="mt-3 text-sm font-medium text-neutral-950 dark:text-neutral-50">Add photos or <span className="underline decoration-neutral-950/30 underline-offset-4 dark:decoration-neutral-50/30">drop them here</span></span>
                           <span id="pr-write-photos-hint" className="mt-1 text-[13px] text-neutral-600 dark:text-neutral-400">Up to 4 photos. JPG, PNG or WebP, 10 MB each.</span>
                           <input ref={fileRef} id="pr-write-photos" onChange={(event) => { add([...event.target.files]); event.target.value = ""; }} name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-labelledby="pr-write-photos-label" aria-describedby="pr-write-photos-hint" className="sr-only" />
                        </label>
                        <p id="pr-write-photos-error" role="alert" hidden={!photosError} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-700 dark:text-red-400"><svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg><span id="pr-write-photos-error-text">{photosError}</span></p>
                        <ul ref={listRef} id="pr-write-photo-list" aria-label="Photos you added" hidden={photos.length === 0} className="mt-3 flex flex-wrap gap-3">
                        {photos.map((photo, i) => (
                           <li key={photo.url} className="relative size-20 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800">
                              <img src={photo.url} alt={`Your photo ${photo.name}`} className="size-full object-cover" />
                              <button type="button" data-remove={i} onClick={() => remove(i)} aria-label={`Remove ${photo.name}`} className="absolute top-1 right-1 inline-flex size-6 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-950 shadow-xs ring-1 ring-neutral-950/10 transition-colors duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 motion-reduce:transition-none dark:bg-neutral-900/90 dark:text-neutral-50 dark:ring-neutral-700 dark:hover:bg-neutral-900 dark:focus-visible:outline-zinc-50"><svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
                           </li>
                        ))}
                     </ul>
                     </div>

                     <div>
                        <label htmlFor="pr-write-name" className="mb-1.5 block text-sm font-medium text-neutral-950 dark:text-neutral-50">Name shown with your review</label>
                        <input ref={nameRef} id="pr-write-name" onInvalid={onInvalid("name")} onBlur={onBlur("name")} onChange={onChange("name")} aria-invalid={errors.name ? "true" : undefined} name="display-name" type="text" autoComplete="nickname" maxLength="40" required defaultValue="Maya O." aria-describedby={errors.name ? "pr-write-name-error" : "pr-write-name-hint"} className="block h-10 w-full rounded-lg bg-neutral-100 px-3 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 placeholder:text-neutral-600 hover:outline-neutral-300 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 aria-[invalid=true]:outline-red-600 dark:bg-neutral-900 dark:text-neutral-50 dark:outline-neutral-700 dark:placeholder:text-neutral-400 dark:hover:outline-neutral-600 dark:focus:outline-zinc-50 dark:aria-[invalid=true]:outline-red-500" />
                        <div className="mt-1.5 flex min-h-5 items-start justify-between gap-4 text-[13px]">
                           <p id="pr-write-name-error" hidden={!errors.name} className="flex min-w-0 items-center gap-1.5 text-red-700 dark:text-red-400"><svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>Enter the name to show, like Maya O.</p>
                           <p id="pr-write-name-hint" hidden={Boolean(errors.name)} className="text-neutral-600 dark:text-neutral-400">We never show your email or full surname.</p>
                        </div>
                     </div>
                  </div>

                  <div className="mt-8 flex flex-col gap-4 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center dark:border-neutral-800">
                     {submitError && (
                        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-red-700 sm:order-last sm:basis-full dark:text-red-400">{submitError}</p>
                     )}
                     <button type="submit" id="pr-write-submit" aria-busy={step === "busy" ? "true" : undefined} className="group inline-grid h-10 w-full cursor-pointer place-items-center rounded-lg bg-zinc-950 px-4 text-sm font-medium whitespace-nowrap text-white shadow-xs transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px disabled:cursor-not-allowed motion-reduce:transition-none sm:w-auto sm:min-w-40 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-50">
                        <span className="col-start-1 row-start-1 flex items-center gap-2 group-aria-busy:invisible">Submit review</span>
                        <span className="invisible col-start-1 row-start-1 flex items-center gap-2 group-aria-busy:visible"><svg className="size-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>Submitting…</span>
                     </button>
                     <p className="text-xs text-neutral-600 dark:text-neutral-400">By submitting, you agree to our <a href="#" className="rounded-sm text-neutral-950 underline decoration-neutral-950/30 underline-offset-2 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-neutral-50 dark:decoration-neutral-50/30 dark:focus-visible:outline-zinc-50">review guidelines</a>.</p>
                  </div>
               </form>

               <div id="pr-write-done" hidden={!done} className="py-4 sm:py-8">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-green-50 text-green-700 ring-1 ring-green-600/20 ring-inset dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20"><svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" /></svg></span>
                  <h2 ref={doneRef} id="pr-write-done-title" tabIndex="-1" className="mt-6 text-lg font-semibold text-balance text-neutral-950 focus:outline-hidden dark:text-neutral-50">Thanks, <span id="pr-write-done-name">{shownName}</span> Your review is in.</h2>
                  <p className="mt-2 max-w-md text-sm/6 text-pretty text-neutral-600 dark:text-neutral-400">We check every review against its order. Yours will appear on the Air Runner page within 48 hours, and we’ll email you when it’s live.</p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                     <a href="#" className="inline-flex h-10 cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium whitespace-nowrap text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50">Back to your orders</a>
                     <button type="button" id="pr-write-edit" onClick={edit} className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-sm px-1 text-sm font-medium text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 disabled:cursor-not-allowed disabled:hover:text-neutral-600 dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50 dark:disabled:hover:text-neutral-400"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" /></svg>Edit your review</button>
                  </div>
               </div>
            </div>

            <aside aria-labelledby="pr-write-tips-title" className="lg:pt-2">
               <h2 id="pr-write-tips-title" className="text-base font-semibold text-balance text-neutral-950 dark:text-neutral-50">What makes a helpful review</h2>
               <ul className="mt-4 space-y-3 text-sm/6 text-neutral-600 dark:text-neutral-400">
                  <li className="flex gap-2.5"><svg className="mt-1 size-4 shrink-0 text-neutral-950 dark:text-neutral-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>How they fit, and the size you usually wear</li>
                  <li className="flex gap-2.5"><svg className="mt-1 size-4 shrink-0 text-neutral-950 dark:text-neutral-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>Where and how often you run in them</li>
                  <li className="flex gap-2.5"><svg className="mt-1 size-4 shrink-0 text-neutral-950 dark:text-neutral-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>How they have held up after a few weeks</li>
                  <li className="flex gap-2.5"><svg className="mt-1 size-4 shrink-0 text-neutral-950 dark:text-neutral-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>Photos taken in daylight, which show the colour best</li>
               </ul>
               <div className="mt-8 border-t border-neutral-950/10 pt-6 dark:border-neutral-800">
                  <h3 className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">Every review is published</h3>
                  <p className="mt-1.5 text-sm/6 text-pretty text-neutral-600 dark:text-neutral-400">Good or bad, as long as it is about the product and leaves out personal details, links and prices from other shops.</p>
               </div>
            </aside>
         </div>
      </section>
   );
}