import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { Nav } from "@/components/ui/Nav";
import { SkipLink } from "@/components/ui/SkipLink";
import { Cursor } from "@/components/ui/Cursor";
import { CanvasRoot } from "@/components/three/CanvasRoot";
import { S0Preloader } from "@/components/sections/S0Preloader";
import { S1Storefront } from "@/components/sections/S1Storefront";
import { S2Hero } from "@/components/sections/S2Hero";
import { S3Layers } from "@/components/sections/S3Layers";
import { S4Colorways } from "@/components/sections/S4Colorways";
import { S5RainTest } from "@/components/sections/S5RainTest";
import { S6Sketch } from "@/components/sections/S6Sketch";
import { S7Streets } from "@/components/sections/S7Streets";
import { S8Walked } from "@/components/sections/S8Walked";
import { S9Drop } from "@/components/sections/S9Drop";

export default function Home() {
  return (
    <SmoothScroll>
      <SkipLink />
      <S0Preloader />
      <Nav />
      <main id="top">
        <div id="content" tabIndex={-1} className="outline-none">
          <S1Storefront />
          <S2Hero />
          <S3Layers />
          <S4Colorways />
          <S5RainTest />
          <S6Sketch />
          <S7Streets />
          <S8Walked />
          <S9Drop />
        </div>
      </main>
      <CanvasRoot />
      <Cursor />
    </SmoothScroll>
  );
}
