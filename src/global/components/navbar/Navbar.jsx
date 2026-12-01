import { useEffect, useRef, useState } from "react";

export default function Navbar() {
   const [open, setOpen] = useState(false);
   const [isScrolled, setIsScrolled] = useState(false);
   const [darkMode, setDarkMode] = useState(() => {
      const savedTheme = localStorage.getItem("theme");
      return savedTheme ? savedTheme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
   });
   const menuRef = useRef(null);
   const toggleRef = useRef(null);
   const closeRef = useRef(null);
   const opened = useRef(false);

   useEffect(() => {
      const handleScroll = () => {
         setIsScrolled((wasScrolled) => wasScrolled ? window.scrollY > 8 : window.scrollY > 80);
      };
      handleScroll();
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleScroll);
   }, []);

   useEffect(() => {
      document.documentElement.classList.toggle("dark", darkMode);
      localStorage.setItem("theme", darkMode ? "dark" : "light");
   }, [darkMode]);

   // One list for every width: pills in the capsule from md, a floating drawer below it.
   // Open, the drawer is a modal dialog: focus goes in, the page behind doesn't scroll, and closing returns focus.
   useEffect(() => {
      document.documentElement.classList.toggle("overflow-hidden", open);
      if (open) closeRef.current?.focus();
      else if (opened.current) toggleRef.current?.focus();
      opened.current = open || opened.current;
      if (!open) return undefined;
      // From md the links sit in the capsule, so an open drawer closes.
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
      } else if (event.key === "Tab") {
         // Tab and Shift+Tab go round the drawer.
         const items = [...menuRef.current.querySelectorAll("a[href], button")];
         const first = items[0];
         const last = items[items.length - 1];
         if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
         } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
         }
      }
   };
   const dialog = open ? { role: "dialog", "aria-modal": "true", "aria-label": "Menu" } : {};

   return (
      <>
      <header aria-hidden={isScrolled} inert={isScrolled} className={`relative z-30 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950 ${isScrolled ? "invisible pointer-events-none" : ""}`}>
         <nav aria-label="Main" onKeyDown={onKeyDown}>
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 md:px-8">
               <a href="/" className="mr-4 flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:focus-visible:outline-zinc-50"><span className="flex size-7 items-center justify-center rounded-full bg-neutral-950 text-white dark:bg-neutral-50 dark:text-neutral-950"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" /></svg></span><span className="text-[15px] font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">Halcyon</span></a>
               <ul className="hidden items-center gap-1 md:flex">
                  {["Features", "How it works", "Pricing", "Changelog"].map((item) => (
                     <li key={item}><a href="#" className="flex h-9 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap text-neutral-600 transition-colors hover:bg-neutral-950/5 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50">{item}</a></li>
                  ))}
               </ul>
               <div className="ml-auto flex items-center gap-2">
                  <button type="button" onClick={() => setDarkMode(!darkMode)} aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`} className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors duration-150 hover:bg-neutral-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50">
                     {darkMode ? (
                        <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
                     ) : (
                        <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" /></svg>
                     )}
                  </button>
                  <a href="/login" className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-950 px-3.5 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200">Profile</a>
                  <button ref={toggleRef} type="button" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open ? "true" : "false"} aria-controls="nav-capsule-menu" className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors hover:bg-neutral-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 md:hidden dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"><svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" /></svg></button>
               </div>
            </div>
            {open && !isScrolled && (
               <>
                  <div className="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-xs md:hidden" onClick={() => setOpen(false)}></div>
                  <div ref={menuRef} id="nav-capsule-menu" {...dialog} className="fixed inset-y-2 right-2 z-50 flex w-[calc(100vw-1rem)] max-w-sm flex-col overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-neutral-950/10 md:hidden dark:bg-neutral-900 dark:ring-neutral-800">
                     <div className="flex h-16 shrink-0 items-center justify-between px-5">
                        <span className="text-[15px] font-semibold text-neutral-950 dark:text-neutral-50">Halcyon</span>
                        <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="inline-flex size-10 items-center justify-center rounded-full text-neutral-950 hover:bg-neutral-100 dark:text-neutral-50 dark:hover:bg-neutral-800"><svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
                     </div>
                     <ul className="flex flex-col gap-1 px-3 pb-3">
                        {["Features", "How it works", "Pricing", "Changelog"].map((item) => (
                           <li key={item}><a href="#" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-base font-medium text-neutral-950 hover:bg-neutral-100 dark:text-neutral-50 dark:hover:bg-neutral-800">{item}</a></li>
                        ))}
                     </ul>
                  </div>
               </>
            )}
         </nav>
      </header>
      {isScrolled && (
      <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4 md:px-8">
         <nav id="nav-capsule" aria-label="Main" onKeyDown={onKeyDown} className="mx-auto max-w-4xl">
            <div className="relative flex h-14 items-center gap-2 pr-2 pl-5">
               <span className="absolute inset-0 -z-10 rounded-full bg-white/80 shadow-xs ring-1 ring-neutral-950/10 backdrop-blur-md dark:bg-neutral-900/80 dark:ring-neutral-800"></span>
               <a href="/" className="mr-4 flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:focus-visible:outline-zinc-50"><span className="flex size-7 items-center justify-center rounded-full bg-neutral-950 text-white dark:bg-neutral-50 dark:text-neutral-950"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" /></svg></span><span className="text-[15px] font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">Halcyon</span></a>
               <div ref={menuRef} id="nav-capsule-menu" data-open={open ? "" : undefined} {...dialog} className="max-md:fixed max-md:top-2 max-md:right-2 max-md:bottom-2 max-md:z-50 max-md:hidden max-md:w-[calc(100vw-1rem)] max-md:max-w-sm max-md:flex-col max-md:overflow-y-auto max-md:rounded-3xl max-md:bg-white max-md:shadow-2xl max-md:ring-1 max-md:ring-neutral-950/10 max-md:data-open:flex md:mx-auto md:flex dark:max-md:bg-neutral-900 dark:max-md:ring-neutral-800">
                  <div className="flex h-16 shrink-0 items-center justify-between gap-4 px-5 md:hidden">
                     <span aria-hidden="true" className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-neutral-950 text-white dark:bg-neutral-50 dark:text-neutral-950"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" /></svg></span><span className="text-[15px] font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">Halcyon</span></span>
                     <button ref={closeRef} type="button" id="nav-capsule-close" onClick={() => setOpen(false)} aria-label="Close menu" className="-mr-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors duration-150 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"><svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
                  </div>
                  <ul className="flex flex-col gap-1 px-3 pb-3 md:flex-row md:items-center md:p-0">
                     <li><a href="#" className="flex items-center font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 max-md:rounded-xl max-md:px-3 max-md:py-2.5 max-md:text-base max-md:text-neutral-950 max-md:hover:bg-neutral-100 md:h-8 md:rounded-full md:px-3 md:text-sm md:whitespace-nowrap md:text-neutral-600 md:hover:bg-neutral-950/5 md:hover:text-neutral-950 dark:focus-visible:outline-zinc-50 dark:max-md:text-neutral-50 dark:max-md:hover:bg-neutral-800 dark:md:text-neutral-400 dark:md:hover:bg-neutral-800 dark:md:hover:text-neutral-50">Features</a></li>
                     <li><a href="#" className="flex items-center font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 max-md:rounded-xl max-md:px-3 max-md:py-2.5 max-md:text-base max-md:text-neutral-950 max-md:hover:bg-neutral-100 md:h-8 md:rounded-full md:px-3 md:text-sm md:whitespace-nowrap md:text-neutral-600 md:hover:bg-neutral-950/5 md:hover:text-neutral-950 dark:focus-visible:outline-zinc-50 dark:max-md:text-neutral-50 dark:max-md:hover:bg-neutral-800 dark:md:text-neutral-400 dark:md:hover:bg-neutral-800 dark:md:hover:text-neutral-50">How it works</a></li>
                     <li><a href="#" className="flex items-center font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 max-md:rounded-xl max-md:px-3 max-md:py-2.5 max-md:text-base max-md:text-neutral-950 max-md:hover:bg-neutral-100 md:h-8 md:rounded-full md:px-3 md:text-sm md:whitespace-nowrap md:text-neutral-600 md:hover:bg-neutral-950/5 md:hover:text-neutral-950 dark:focus-visible:outline-zinc-50 dark:max-md:text-neutral-50 dark:max-md:hover:bg-neutral-800 dark:md:text-neutral-400 dark:md:hover:bg-neutral-800 dark:md:hover:text-neutral-50">Pricing</a></li>
                     <li><a href="#" className="flex items-center font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 max-md:rounded-xl max-md:px-3 max-md:py-2.5 max-md:text-base max-md:text-neutral-950 max-md:hover:bg-neutral-100 md:h-8 md:rounded-full md:px-3 md:text-sm md:whitespace-nowrap md:text-neutral-600 md:hover:bg-neutral-950/5 md:hover:text-neutral-950 dark:focus-visible:outline-zinc-50 dark:max-md:text-neutral-50 dark:max-md:hover:bg-neutral-800 dark:md:text-neutral-400 dark:md:hover:bg-neutral-800 dark:md:hover:text-neutral-50">Changelog</a></li>
                  </ul>
               </div>
               <a href="/login" className="group inline-flex h-10 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-sm font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 max-md:ml-auto dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-50">Profile<svg className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a>
               <button type="button" onClick={() => setDarkMode(!darkMode)} aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`} className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors duration-150 hover:bg-neutral-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50">
                  {darkMode ? (
                     <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
                  ) : (
                     <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" /></svg>
                  )}
               </button>
               <button ref={toggleRef} type="button" id="nav-capsule-toggle" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open ? "true" : "false"} aria-controls="nav-capsule-menu" className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-950 transition-colors duration-150 hover:bg-neutral-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 md:hidden dark:text-neutral-50 dark:hover:bg-neutral-800 dark:focus-visible:outline-zinc-50"><svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" /></svg></button>
            </div>
            <div id="nav-capsule-scrim" hidden={!open} onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-xs md:hidden"></div>
         </nav>
      </header>
      )}
      </>
   );
}