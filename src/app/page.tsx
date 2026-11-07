"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { InquiryProvider } from "@/components/site/inquiry";
import { HomeView } from "@/components/views/home";
import { AboutView } from "@/components/views/about";
import { CoursesView } from "@/components/views/courses";
import { ServicesView } from "@/components/views/services";
import { EventsView } from "@/components/views/events";
import { NewsView } from "@/components/views/news";
import { GalleryView } from "@/components/views/gallery";
import { ROUTES, VIEW_TITLES, type RouteKey } from "@/lib/content";

function parseHash(): RouteKey {
  if (typeof window === "undefined") return "home";
  const h = window.location.hash.replace(/^#\/?/, "").trim();
  return (ROUTES as string[]).includes(h) ? (h as RouteKey) : "home";
}

export default function Page() {
  const [route, setRoute] = useState<RouteKey>("home");

  useEffect(() => {
    const apply = () => setRoute(parseHash());
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  useEffect(() => {
    document.title = VIEW_TITLES[route];
  }, [route]);

  const navigate = useCallback(
    (r: RouteKey) => {
      if (r === route) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      window.location.hash = `/${r}`;
    },
    [route]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <InquiryProvider>
      <div className="flex min-h-screen flex-col">
        <Header route={route} navigate={navigate} />
        <main className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            >
              {route === "home" && <HomeView navigate={navigate} />}
              {route === "about" && <AboutView />}
              {route === "courses" && <CoursesView />}
              {route === "services" && <ServicesView />}
              {route === "events" && <EventsView />}
              {route === "news" && <NewsView />}
              {route === "gallery" && <GalleryView />}
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer navigate={navigate} />
      </div>
    </InquiryProvider>
  );
}
