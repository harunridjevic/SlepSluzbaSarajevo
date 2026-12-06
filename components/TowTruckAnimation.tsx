"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/siteConfig";

interface TowTruckAnimationProps {
  subText?: string;
}

// Tekst ispod kamiona dolazi iz lib/siteConfig.ts (content.towTruckSubText).
// The text below the truck comes from lib/siteConfig.ts.
const TowTruckAnimation = ({ subText = siteConfig.content.towTruckSubText }: TowTruckAnimationProps) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const hasText = subText && subText.trim() !== "";

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 bg-yellow-500 flex items-center justify-center"
          initial={{ opacity: 1.5 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Truck — exact original: x 100%→-100%, duration 1s linear, w-76 h-24 */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: "-100%" }}
            exit={{ x: "100%" }}
            transition={{ duration: 1, ease: "linear" }}
            className="absolute"
          >
            <img
              src="/towing_car.webp"
              alt="Šleper"
              className="w-76 h-24 text-white fill-current"
            />
          </motion.div>

          {/* Optional static text — rendered below the truck */}
          {hasText && (
            <div className="absolute" style={{ top: "calc(50% + 72px)" }}>
              <p
                className="text-black font-bold tracking-tight text-center px-8"
                style={{ fontSize: "1.5rem", lineHeight: "1.3" }}
              >
                {subText}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TowTruckAnimation;
