import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchSingleProduct } from "../../../store/productSlice";
import { addToCart } from "../../../store/cartSlice";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHw1fHxzbmVha2Vyc3xlbnwwfDB8fHwxNzEyMjIzNDAyfDA&ixlib=rb-4.0.3&q=80&w=1080";

export default function Product({ id: productId }) {
  const { selectedProduct: product } = useSelector(
    (state) => state.product,
  );
  const { token } = useSelector((state) => state.auth);
  const review = product.reviews;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(fetchSingleProduct(productId));
  }, [dispatch, productId]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");

  const inStock = Math.max(1, Number(product.productQuantity) || 1);

  const changeQty = (n) => {
    setQty(Math.max(1, Math.min(inStock, n)));
    setAdded(false);
  };
  const add = async () => {
    if (!token) {
      navigate("/login");
      return;
    }
    const result = await dispatch(addToCart(product));
    setAdded(Boolean(result?.ok));
    setMessage(
      result?.ok
        ? `Added to your cart: ${product.productName}.`
        : "Could not add the item to your cart.",
    );
  };
  const toggleSaved = () => {
    setSaved(!saved);
    setMessage(
      saved ? "Removed from your wishlist." : "Saved to your wishlist.",
    );
  };

  return (
    <section
      id="pv-config"
      aria-labelledby="pv-config-title"
      className="px-4 py-10 md:px-8 md:py-16"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12 xl:grid-cols-2">
          <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-neutral-100 dark:bg-neutral-900 dark:ring-1 dark:ring-neutral-800">
              <img
                id="pv-config-photo"
                src={
                  product.productImage &&
                  !product.productImage.toLowerCase().endsWith(".pdf")
                    ? product.productImage
                    : FALLBACK_IMG
                }
                alt={product.productName || "Product photo"}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMG;
                }}
                className="size-full object-contain p-6 sm:p-12"
              />
            </div>
          </div>

          <div className="min-w-0">
            <h1
              id="pv-config-title"
              className="mt-1 text-2xl font-semibold tracking-tight text-balance text-neutral-950 sm:text-3xl dark:text-neutral-50"
            >
              {product.productName}
            </h1>
            <div className="mt-3">
              <a
                href="#"
                className="inline-flex items-center gap-2 rounded-sm text-sm text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50"
              >
                <span className="flex shrink-0 gap-0.5" aria-hidden="true">
                  <svg
                    className="size-4 fill-[#ffc107] text-[#ffc107]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
                  </svg>
                  <svg
                    className="size-4 fill-[#ffc107] text-[#ffc107]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
                  </svg>
                  <svg
                    className="size-4 fill-[#ffc107] text-[#ffc107]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
                  </svg>
                  <svg
                    className="size-4 fill-[#ffc107] text-[#ffc107]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
                  </svg>
                  <span className="relative flex">
                    <svg
                      className="size-4 fill-neutral-200 text-neutral-200 dark:fill-neutral-700 dark:text-neutral-700"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
                    </svg>
                    <svg
                      className="absolute inset-0 size-4 fill-[#ffc107] text-[#ffc107]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 18.338a2.1 2.1 0 0 0-.987.244L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679A.53.53 0 0 1 12 2" />
                    </svg>
                  </span>
                </span>
                <span aria-hidden="true">
                  <span className="font-medium text-neutral-950 dark:text-neutral-50">
                    {review?.length
                      ? (
                          review.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
                          review.length
                        ).toFixed(1)
                      : "0.0"}
                  </span>{" "}
                  ·{" "}
                  <span className="underline underline-offset-4">
                    {review && `${review.length}`} reviews 
                  </span>
                </span>
                <span className="sr-only">
                  {review?.length
                    ? (
                        review.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
                        review.length
                      ).toFixed(1)
                    : "0.0"}{" "}
                  out of 5, {review?.length || 0} reviews
                </span>
              </a>
            </div>
            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p
                id="pv-config-price"
                aria-live="polite"
                className="text-2xl font-semibold tracking-tight text-neutral-950 tabular-nums dark:text-neutral-50"
              >{`$${product.productPrice}`}</p>
            </div>
            <p className="mt-4 text-[15px]/6 text-pretty text-green-600 dark:text-neutral-400">
              {product.productQuantity} left in stock.
            </p>
            <div className="mt-4 flex gap-3">
              <div className="flex h-11 w-32 shrink-0 items-center rounded-lg bg-neutral-100 outline-1 -outline-offset-1 outline-neutral-200 has-[input:focus]:outline-2 has-[input:focus]:-outline-offset-2 has-[input:focus]:outline-zinc-950 dark:bg-neutral-900 dark:outline-neutral-700 dark:has-[input:focus]:outline-zinc-50">
                <button
                  type="button"
                  id="pv-config-minus"
                  aria-label="One fewer"
                  disabled={qty <= 1}
                  onClick={() => changeQty(qty - 1)}
                  className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-neutral-600 dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50 dark:disabled:hover:text-neutral-400"
                >
                  <svg
                    className="size-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                  </svg>
                </button>
                <label htmlFor="pv-config-qty" className="sr-only">
                  Quantity
                </label>
                <input
                  id="pv-config-qty"
                  type="number"
                  inputMode="numeric"
                  value={qty}
                  onChange={(event) =>
                    changeQty(Number(event.target.value) || 1)
                  }
                  className="h-full w-0 min-w-0 flex-1 [appearance:textfield] bg-transparent text-center text-sm font-medium text-neutral-950 tabular-nums outline-hidden dark:text-neutral-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  id="pv-config-plus"
                  aria-label="One more"
                  disabled={qty >= inStock}
                  onClick={() => changeQty(qty + 1)}
                  className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-neutral-600 dark:text-neutral-400 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50 dark:disabled:hover:text-neutral-400"
                >
                  <svg
                    className="size-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                  </svg>
                </button>
              </div>
              <button
                type="button"
                id="pv-config-add"
                data-added={added ? "" : undefined}
                onClick={add}
                className="group/add inline-grid h-11 min-w-0 grow cursor-pointer place-items-center rounded-lg bg-zinc-950 px-5 text-[15px] font-medium whitespace-nowrap text-white shadow-xs transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-50"
              >
                <span className="col-start-1 row-start-1 flex items-center gap-2 group-data-added/add:invisible">
                  <svg
                    className="size-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="8" cy="21" r="1" />
                    <circle cx="19" cy="21" r="1" />
                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                  </svg>
                  Add to cart
                </span>
                <span className="invisible col-start-1 row-start-1 flex items-center gap-2 group-data-added/add:visible">
                  <svg
                    className="size-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Added
                </span>
              </button>
              <button
                type="button"
                id="pv-config-wish"
                aria-pressed={saved ? "true" : "false"}
                onClick={toggleSaved}
                aria-label="Save to wishlist"
                className="group/wish inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 shadow-xs transition-colors duration-150 hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 aria-pressed:text-red-600 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50 dark:focus-visible:outline-zinc-50 dark:aria-pressed:text-red-400"
              >
                <svg
                  className="size-5 group-aria-pressed/wish:fill-current"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
                </svg>
              </button>
            </div>
            <p id="pv-config-status" role="status" className="sr-only">
              {message}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
