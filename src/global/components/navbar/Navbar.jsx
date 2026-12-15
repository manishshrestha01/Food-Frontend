import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const NAV_ITEMS = [
   { label: "New Arrivals", href: "/new" },
   { label: "Categories", href: "/categories" },
   { label: "Deals", href: "/deals" },
   { label: "Orders", href: "/orders" },
];

export default function Navbar({
   cartCount,
   searchQuery = "",
   onSearchChange,
   onSearchSubmit,
   onCartClick,
}) {
   const cartState = useSelector((state) => state.cart);
   const items = Array.isArray(cartState)
      ? cartState
      : Array.isArray(cartState?.items)
        ? cartState.items
        : [];
   const resolvedCartCount = typeof cartCount === "number" ? cartCount : items.length;
   
   const [open, setOpen] = useState(false);
   const [isScrolled, setIsScrolled] = useState(false);
   const [localQuery, setLocalQuery] = useState(searchQuery);
   const [darkMode, setDarkMode] = useState(() => {
      const savedTheme = localStorage.getItem("theme");
      return savedTheme
         ? savedTheme === "dark"
         : window.matchMedia("(prefers-color-scheme: dark)").matches;
   });

   const menuRef = useRef(null);
   const toggleRef = useRef(null);
   const closeRef = useRef(null);
   const searchInputRef = useRef(null);
   const opened = useRef(false);

   useEffect(() => {
      setLocalQuery(searchQuery);
   }, [searchQuery]);

   useEffect(() => {
      const handleScroll = () => {
         setIsScrolled((wasScrolled) =>
            wasScrolled ? window.scrollY > 8 : window.scrollY > 80
         );
      };
      handleScroll();
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleScroll);
   }, []);

   useEffect(() => {
      document.documentElement.classList.toggle("dark", darkMode);
      localStorage.setItem("theme", darkMode ? "dark" : "light");
   }, [darkMode]);

   // Shortcut `/` focuses search when drawer is closed and user isn't typing in an input
   useEffect(() => {
      const handleGlobalKey = (e) => {
         if (
            e.key === "/" &&
            !open &&
            document.activeElement?.tagName !== "INPUT" &&
            document.activeElement?.tagName !== "TEXTAREA" &&
            !document.activeElement?.isContentEditable
         ) {
            e.preventDefault();
            searchInputRef.current?.focus();
         }
      };
      window.addEventListener("keydown", handleGlobalKey);
      return () => window.removeEventListener("keydown", handleGlobalKey);
   }, [open]);

   useEffect(() => {
      document.documentElement.classList.toggle("overflow-hidden", open);
      if (open) closeRef.current?.focus();
      else if (opened.current) toggleRef.current?.focus();
      opened.current = open || opened.current;
      if (!open) return undefined;

      const wide = window.matchMedia("(min-width: 48rem)");
      const onWide = () => {
         if (wide.matches) setOpen(false);
      };
      wide.addEventListener("change", onWide);
      return () => {
         wide.removeEventListener("change", onWide);
         document.documentElement.classList.remove("overflow-hidden");
      };
   }, [open]);

   const onKeyDown = (event) => {
      if (!open) return;
      if (event.key === "Escape") {
         event.preventDefault();
         setOpen(false);
      } else if (event.key === "Tab" && menuRef.current) {
         const focusable = [...menuRef.current.querySelectorAll("a[href], button, input")];
         if (!focusable.length) return;
         const first = focusable[0];
         const last = focusable[focusable.length - 1];
         if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
         } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
         }
      }
   };

   const handleSearch = (e) => {
      e.preventDefault();
      onSearchSubmit?.(localQuery);
   };

   const handleQueryChange = (val) => {
      setLocalQuery(val);
      onSearchChange?.(val);
   };

   const BrandMark = () => (
      <a
         href="/"
         className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:focus-visible:outline-zinc-50"
      >
         <span className="flex size-7 items-center justify-center rounded-full bg-neutral-950 text-white dark:bg-neutral-50 dark:text-neutral-950">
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
               <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
               <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
               <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
            </svg>
         </span>
         <span className="text-[15px] font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
            Halcyon
         </span>
      </a>
   );

   const ThemeToggle = () => (
      <button
         type="button"
         onClick={() => setDarkMode(!darkMode)}
         aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
         className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors duration-150 hover:bg-neutral-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"
      >
         {darkMode ? (
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
               <circle cx="12" cy="12" r="4" />
               <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
         ) : (
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
               <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
            </svg>
         )}
      </button>
   );

   const CartButton = ({ compact = false }) => {
      const content = (
         <>
            <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
               <circle cx="8" cy="21" r="1" />
               <circle cx="19" cy="21" r="1" />
               <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            {!compact && <span>Cart</span>}
            {resolvedCartCount > 0 && (
               <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-semibold text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
                  {resolvedCartCount > 99 ? "99+" : resolvedCartCount}
               </span>
            )}
         </>
      );

      if (onCartClick) {
         return (
            <button
               type="button"
               onClick={onCartClick}
               aria-label={`Cart with ${resolvedCartCount} items`}
               className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-zinc-950 px-3 text-sm font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-50"
            >
               {content}
            </button>
         );
      }

      return (
         <a
            href="#"
            onClick={()=>navigate("/cart")}
            aria-label={`Cart with ${resolvedCartCount} items`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-zinc-950 px-3 text-sm font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-50"
         >
            {content}
         </a>
      );
   };

   const Drawer = () =>
      open ? (
         <>
            <div
               className="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-xs md:hidden"
               onClick={() => setOpen(false)}
            />
            <div
               ref={menuRef}
               id="ecommerce-mobile-drawer"
               role="dialog"
               aria-modal="true"
               aria-label="Storefront Menu"
               className="fixed inset-y-2 right-2 z-50 flex w-[calc(100vw-1rem)] max-w-sm flex-col overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-neutral-950/10 md:hidden dark:bg-neutral-900 dark:ring-neutral-800"
            >
               <div className="flex h-16 shrink-0 items-center justify-between px-5">
                  <BrandMark />
                  <button
                     ref={closeRef}
                     type="button"
                     onClick={() => setOpen(false)}
                     aria-label="Close menu"
                     className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-neutral-950 hover:bg-neutral-100 dark:text-neutral-50 dark:hover:bg-neutral-800"
                  >
                     <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                     </svg>
                  </button>
               </div>

               <form onSubmit={handleSearch} className="px-4 pb-3">
                  <label htmlFor="mobile-nav-search" className="sr-only">
                     Search products
                  </label>
                  <div className="relative">
                     <input
                        id="mobile-nav-search"
                        type="search"
                        value={localQuery}
                        onChange={(e) => handleQueryChange(e.target.value)}
                        placeholder="Search products..."
                        className="h-10 w-full rounded-full border border-neutral-200 bg-neutral-50 pr-4 pl-9 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-50 dark:placeholder:text-neutral-500"
                     />
                     <svg className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                     </svg>
                  </div>
               </form>

               <ul className="flex flex-col gap-1 px-3 pb-4">
                  {NAV_ITEMS.map((item) => (
                     <li key={item.label}>
                        <a
                           href={item.href}
                           onClick={() => setOpen(false)}
                           className="block rounded-xl px-3 py-2.5 text-base font-medium text-neutral-950 hover:bg-neutral-100 dark:text-neutral-50 dark:hover:bg-neutral-800"
                        >
                           {item.label}
                        </a>
                     </li>
                  ))}
               </ul>

               <div className="mt-auto flex items-center justify-between gap-2 border-t border-neutral-200 p-4 dark:border-neutral-800">
                  <a
                     href="/profile"
                     onClick={() => setOpen(false)}
                     className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-neutral-200 text-sm font-medium text-neutral-950 hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-50 dark:hover:bg-neutral-800"
                  >
                     Account
                  </a>
                  <CartButton />
               </div>
            </div>
         </>
      ) : null;

      const navigate = useNavigate();
   return (
      <>
         <header
            aria-hidden={isScrolled}
            inert={isScrolled}
            className={`relative z-30 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950 ${
               isScrolled ? "invisible pointer-events-none" : ""
            }`}
         >
            <nav aria-label="Main" onKeyDown={onKeyDown}>
               <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:px-8">
                  <BrandMark />

                  <ul className="hidden items-center gap-1 lg:flex">
                     {NAV_ITEMS.map((item) => (
                        <li key={item.label}>
                           <a
                              href={item.href}
                              className="flex h-9 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap text-neutral-600 transition-colors hover:bg-neutral-950/5 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50"
                           >
                              {item.label}
                           </a>
                        </li>
                     ))}
                  </ul>

                  <form onSubmit={handleSearch} className="hidden max-w-xs flex-1 md:block lg:ml-2">
                     <label htmlFor="desktop-nav-search" className="sr-only">
                        Search catalog
                     </label>
                     <div className="relative">
                        <input
                           ref={searchInputRef}
                           id="desktop-nav-search"
                           type="search"
                           value={localQuery}
                           onChange={(e) => handleQueryChange(e.target.value)}
                           placeholder="Search items..."
                           className="h-9 w-full rounded-full border border-neutral-200 bg-neutral-50 pr-10 pl-8 text-sm text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-50 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600"
                        />
                        <svg className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                           <circle cx="11" cy="11" r="8" />
                           <path d="m21 21-4.3-4.3" />
                        </svg>
                        <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-neutral-200 px-1.5 py-0.5 text-[10px] font-medium text-neutral-400 sm:inline-block dark:border-neutral-700">
                           /
                        </kbd>
                     </div>
                  </form>

                  <div className="ml-auto flex items-center gap-2">
                     <ThemeToggle />
                     <a
                        href="/profile"
                        className="hidden h-9 items-center justify-center rounded-full border border-neutral-200 px-3.5 text-sm font-medium whitespace-nowrap text-neutral-950 transition-colors hover:bg-neutral-100 sm:inline-flex dark:border-neutral-800 dark:text-neutral-50 dark:hover:bg-neutral-800"
                     >
                        Profile
                     </a>
                     <CartButton />
                     <button
                        ref={toggleRef}
                        type="button"
                        onClick={() => setOpen(true)}
                        aria-label="Menu"
                        aria-expanded={open ? "true" : "false"}
                        aria-controls="ecommerce-mobile-drawer"
                        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors hover:bg-neutral-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 md:hidden dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"
                     >
                        <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                           <path d="M4 5h16" />
                           <path d="M4 12h16" />
                           <path d="M4 19h16" />
                        </svg>
                     </button>
                  </div>
               </div>
               {!isScrolled && <Drawer />}
            </nav>
         </header>

         {isScrolled && (
            <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4 md:px-8">
               <nav aria-label="Main" onKeyDown={onKeyDown} className="mx-auto max-w-4xl">
                  <div className="relative flex h-14 items-center gap-2 pr-2 pl-5">
                     <span className="absolute inset-0 -z-10 rounded-full bg-white/85 shadow-xs ring-1 ring-neutral-950/10 backdrop-blur-md dark:bg-neutral-900/85 dark:ring-neutral-800" />
                     <BrandMark />

                     <ul className="mx-auto hidden items-center gap-0.5 md:flex">
                        {NAV_ITEMS.map((item) => (
                           <li key={item.label}>
                              <a
                                 href={item.href}
                                 className="flex h-8 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap text-neutral-600 transition-colors duration-150 hover:bg-neutral-950/5 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50"
                              >
                                 {item.label}
                              </a>
                           </li>
                        ))}
                     </ul>

                     <div className="ml-auto flex items-center gap-1.5 md:ml-0">
                        <ThemeToggle />
                        <CartButton compact />
                        <a
                           href="/profile"
                           className="group hidden h-9 items-center gap-1 rounded-full border border-neutral-200/80 px-3 text-sm font-medium whitespace-nowrap text-neutral-950 transition-colors hover:bg-neutral-100 sm:inline-flex dark:border-neutral-700 dark:text-neutral-50 dark:hover:bg-neutral-800"
                        >
                           Profile
                        </a>
                        <button
                           ref={toggleRef}
                           type="button"
                           onClick={() => setOpen(true)}
                           aria-label="Menu"
                           aria-expanded={open ? "true" : "false"}
                           aria-controls="ecommerce-mobile-drawer"
                           className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors duration-150 hover:bg-neutral-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 md:hidden dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"
                        >
                           <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M4 5h16" />
                              <path d="M4 12h16" />
                              <path d="M4 19h16" />
                           </svg>
                        </button>
                     </div>
                  </div>
                  {isScrolled && <Drawer />}
               </nav>
            </header>
         )}
      </>
   );
}