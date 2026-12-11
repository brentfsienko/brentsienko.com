"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { PixelBloom, PixelRock } from "@/components/PixelArt";

/** Clip region of /art/tree.svg (viewBox 262.5 × 262.5). */
const TREE_BOX = { left: 19.13, top: 0, width: 193.13, height: 262 };

const TREE_RATIO = TREE_BOX.width / TREE_BOX.height;
/** Below this width the tree hangs half off the right edge. */
const NARROW_PX = 640;
/** Room kept between the tree and the words. */
const TEXT_GAP_PX = 12;
const MIN_TREE_PX = 96;

type Layout = {
  bottom: number;
  treeH: number;
  /** How far the tree is pushed past the right edge, in px. */
  treeShift: number;
};

export function HomeGround() {
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const measure = () => {
      const header = document.querySelector("header");
      const footer = document.querySelector("footer");
      const headerBottom = header?.getBoundingClientRect().bottom ?? 56;
      const footerTop =
        footer?.getBoundingClientRect().top ?? window.innerHeight - 36;
      const gap = Math.max(0, footerTop - headerBottom);
      const fullH = gap * 0.98;

      // Keep the tree off the words: it either fits to the right of them
      // or below them, whichever lets it be bigger (never bigger than before).
      const vw = window.innerWidth;
      const narrow = vw < NARROW_PX;
      const visible = narrow ? 0.5 : 1;
      const rightPad = Math.min(12, Math.max(4, vw * 0.012));
      let textRight = 0;
      let textBottom = 0;
      document.querySelectorAll("#home-copy > *").forEach((el) => {
        const r = el.getBoundingClientRect();
        textRight = Math.max(textRight, r.right);
        textBottom = Math.max(textBottom, r.bottom);
      });
      const besideH =
        (vw - rightPad - textRight - TEXT_GAP_PX) / (TREE_RATIO * visible);
      const belowH = footerTop - textBottom - TEXT_GAP_PX;
      let treeH = Math.min(fullH, Math.max(MIN_TREE_PX, besideH, belowH));

      // On phones, also keep the chair clear of the flowers: the chair sits a
      // fixed distance left of the tree, so cap the tree's visible width.
      if (narrow) {
        const chair = document.getElementById("home-chair")?.getBoundingClientRect();
        const tree = document.getElementById("home-tree")?.getBoundingClientRect();
        const flowers = document
          .querySelector(".home-flowers")
          ?.getBoundingClientRect();
        if (chair && tree && flowers) {
          const chairToTree = tree.left - chair.left;
          const room = vw - rightPad - chairToTree - flowers.right - TEXT_GAP_PX;
          treeH = Math.min(treeH, Math.max(0, room) / (TREE_RATIO * visible));
        }
      }

      setLayout({
        bottom: Math.max(0, window.innerHeight - footerTop),
        treeH,
        treeShift: narrow ? (treeH * TREE_RATIO) / 2 : 0,
      });
    };

    measure();
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    const header = document.querySelector("header");
    const footer = document.querySelector("footer");
    const copy = document.getElementById("home-copy");
    if (header) ro.observe(header);
    if (footer) ro.observe(footer);
    if (copy) ro.observe(copy);
    return () => {
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, []);

  const bottom = layout?.bottom;
  const treeH = layout?.treeH;
  const treeW = treeH != null ? treeH * TREE_RATIO : undefined;
  const treeVars =
    treeH != null
      ? ({ ["--home-tree-h"]: `${treeH}px` } as CSSProperties)
      : undefined;

  return (
    <>
      <div
        className="pointer-events-none fixed z-[1] flex items-end"
        style={{
          right: "clamp(0.25rem, 1.2vw, 0.75rem)",
          bottom: bottom ?? "var(--site-footer-h)",
          // Hidden until measured, so phones never flash the full-size tree.
          visibility: layout ? "visible" : "hidden",
          transform: layout?.treeShift
            ? `translateX(${layout.treeShift}px)`
            : undefined,
        }}
        aria-hidden
      >
        <div
          id="home-chair"
          className="relative z-[1] mr-2 shrink-0 sm:-mr-3"
        >
          <Image
            src="/art/pixel-chair.png"
            alt=""
            width={1024}
            height={1024}
            className="pixel w-[72px] max-w-none select-none sm:w-[96px] lg:w-[110px]"
            sizes="110px"
          />
          <span
            id="home-chair-seat"
            className="absolute left-[18%] right-[20%] top-[46%] h-px"
          />
        </div>
        <div
          id="home-rock"
          className="relative z-[2] -mr-2 mb-px shrink-0 sm:-mr-3"
        >
          <PixelRock
            width={64}
            height={22}
            className="w-[58px] sm:w-[66px] lg:w-[72px]"
          />
          <span
            id="home-rock-top"
            className="absolute left-[3%] right-[3%] top-[8.33%] h-px"
          />
        </div>
        <div
          id="home-tree"
          className="home-tree"
          style={
            treeH != null && treeW != null
              ? { height: treeH, width: treeW, ...treeVars }
              : treeVars
          }
        >
          <img
            src="/art/tree.svg"
            alt=""
            className="pixel max-w-none select-none"
          />
        </div>
      </div>

      <div
        className="home-flowers pointer-events-none fixed z-[2] flex items-end gap-2 sm:gap-4"
        style={{
          left: "var(--site-left)",
          bottom: bottom ?? "var(--site-footer-h)",
        }}
        aria-hidden
      >
        <PixelBloom
          palette="rose"
          shape="heart"
          sway
          width={40}
          height={70}
          className="h-[3.6rem] w-auto sm:h-[4.6rem]"
        />
        <PixelBloom
          palette="gold"
          shape="bench"
          sway
          width={32}
          height={56}
          className="h-[2.8rem] w-auto sm:h-[3.5rem]"
        />
        <PixelBloom
          palette="lilac"
          shape="burst"
          sway
          width={44}
          height={77}
          className="h-[4.2rem] w-auto sm:h-[5.4rem]"
        />
      </div>
    </>
  );
}
