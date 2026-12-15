import { useEffect } from "react";
import Navbar from "../../../global/components/navbar/Navbar";
import Footer from "../../../global/components/navbar/Footer";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../../store/cartSlice";
import { fetchProducts } from "../../../store/productSlice";
import { STATUS } from "../../../global/status/status";
import { useNavigate } from "react-router-dom";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHw1fHxzbmVha2Vyc3xlbnwwfDB8fHwxNzEyMjIzNDAyfDA&ixlib=rb-4.0.3&q=80&w=1080";

export default function Product() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: products, status, message } = useSelector((state) => state.product);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // The backend cart needs a logged-in user.
  const handleAddToCart = (product) => {
    if (!token) {
      navigate("/login");
      return;
    }
    dispatch(addToCart(product));
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen w-full bg-slate-100 dark:bg-slate-950 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {status === STATUS.LOADING && (
            <p className="text-center text-slate-600 dark:text-slate-400">Loading products…</p>
          )}
          {status === STATUS.ERROR && (
            <p className="text-center text-red-600 dark:text-red-400">
              {message || "Could not load products. Is the backend running?"}
            </p>
          )}
          {status === STATUS.SUCCESS && products.length === 0 && (
            <p className="text-center text-slate-600 dark:text-slate-400">
              No products yet.
            </p>
          )}
        </div>
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {products.map((product) => {
            const isPdf = product.productImage?.toLowerCase().endsWith(".pdf");
            return (
              <article
                key={product._id}
                className="group w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-200 overflow-hidden"
              >
                <div className="relative overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img
                    className="object-cover h-60 w-full group-hover:scale-105 transition-transform duration-300"
                    src={isPdf ? FALLBACK_IMG : product.productImage}
                    onClick={() => navigate(`/product-details/${product._id}`)}
                    alt={product.productName}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />
                </div>

                <div
                  onClick={() => navigate(`/product-details/${product._id}`)}
                  className="flex flex-col gap-2 pt-4 px-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                      {product.productName}
                    </h2>
                    <span className="shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 capitalize">
                      {product.productStatus}
                    </span>
                  </div>

                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    {product.productQuantity} left in stock
                  </span>

                  <span className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                    {product.productPrice}
                  </span>
                </div>

                <div className="mt-4 px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-800">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full flex justify-between items-center font-semibold text-sm text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    <span>Add to Cart</span>
                    <svg
                      className="h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <Footer />
    </>
  );
}
