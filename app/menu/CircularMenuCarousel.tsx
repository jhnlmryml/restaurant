"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Info, Plus } from "lucide-react";
import { gsap } from "gsap";
import { Card3D, Card3DBody, Card3DItem } from "@/components/ui/card-3d";
import CircularCarousel, {
  type CircularCarouselControls,
  type CircularCarouselItem,
} from "@/components/CircularCarousel";
import { dishCardImage, dishPreviewImage, peso, type Dish } from "./dishes";

function FoodCard({
  dish,
  active,
  moving,
  added,
  addDisabled,
  detailsOpen,
  onToggleDetails,
  onCloseDetails,
  onAdd,
}: {
  dish: Dish;
  active: boolean;
  moving: boolean;
  added: boolean;
  addDisabled: boolean;
  detailsOpen: boolean;
  onToggleDetails: (id: string) => void;
  onCloseDetails: () => void;
  onAdd: (dish: Dish, image: HTMLImageElement | null) => void;
}) {
  const detailsRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const image = dishPreviewImage(dish);

  useLayoutEffect(() => {
    const details = detailsRef.current;
    if (!details) return;
    gsap.set(details, { yPercent: 100, autoAlpha: 0 });
    return () => {
      gsap.killTweensOf(details);
    };
  }, []);

  useLayoutEffect(() => {
    const details = detailsRef.current;
    if (!details) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(details, { yPercent: detailsOpen ? 0 : 100, autoAlpha: detailsOpen ? 1 : 0 });
      return;
    }
    gsap.to(details, {
      yPercent: detailsOpen ? 0 : 100,
      autoAlpha: detailsOpen ? 1 : 0,
      duration: detailsOpen ? 0.38 : 0.24,
      ease: detailsOpen ? "power3.out" : "power2.in",
      overwrite: true,
    });
  }, [detailsOpen]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || (active && !moving && !detailsOpen)) return;
    stage.style.removeProperty("--card-3d-x");
    stage.style.removeProperty("--card-3d-y");
  }, [active, moving, detailsOpen]);

  return (
    <div
      ref={cardRef}
      className="market-food-card"
      data-card-active={active}
      data-carousel-moving={moving}
      data-details-open={detailsOpen}
    >
      <Card3D ref={stageRef} className="market-card-3d" tilt={10}>
        <Card3DBody className="market-card-3d-body">
          <div className="market-card">
            <div className="market-card-art">
              <Card3DItem translateZ={10} className="market-card-pattern" aria-hidden="true" />
              <Card3DItem translateZ={100} className="market-card-image-layer">
                <Image
                  src={image}
                  alt={dish.name}
                  fill
                  unoptimized
                  sizes="(max-width: 700px) 76vw, (max-width: 1200px) 35vw, 330px"
                  draggable={false}
                  className={`market-food-image ${dishCardImage(dish).endsWith(".png") ? "market-cutout" : "market-photo"}`}
                />
              </Card3DItem>
            </div>
            <Card3DItem translateZ={70} className="market-card-action-layer market-card-details-toggle-layer">
              <button
                type="button"
                className="market-card-details-toggle ui-round-control"
                aria-label={`${detailsOpen ? "Hide" : "Show"} quick details for ${dish.name}`}
                aria-expanded={detailsOpen}
                onClick={event => {
                  event.stopPropagation();
                  onToggleDetails(dish.id);
                }}
              >
                <Info size={16} />
              </button>
            </Card3DItem>
            <Card3DItem translateZ={70} className="market-card-action-layer market-card-add-layer">
              <button
                type="button"
                className="market-card-add ui-round-control"
                aria-label={addDisabled ? `${dish.name} cart limit reached` : `Add ${dish.name} to cart`}
                disabled={addDisabled}
                onClick={event => {
                  event.stopPropagation();
                  onCloseDetails();
                  const source = event.currentTarget
                    .closest(".market-food-card")
                    ?.querySelector<HTMLImageElement>(".market-food-image") ?? null;
                  onAdd(dish, source);
                }}
              >
                {added ? <Check size={19} /> : <Plus size={20} />}
              </button>
            </Card3DItem>
            <div className="market-card-caption">
              <div className="market-card-caption-copy">
                <Card3DItem translateZ={30} className="market-card-category-layer">
                  <span className="market-card-category">{dish.category}</span>
                </Card3DItem>
                <Card3DItem translateZ={50} className="market-card-name-layer">
                  <h3>{dish.name}</h3>
                </Card3DItem>
                <Card3DItem translateZ={40} className="market-card-flavor-layer">
                  <p className="market-card-flavor">{dish.flavor}</p>
                </Card3DItem>
              </div>
              <Card3DItem translateZ={60} className="market-card-price">
                <strong>{peso(dish.price)}</strong>
              </Card3DItem>
            </div>
            <Card3DItem
              translateZ={20}
              className="market-card-details-layer"
              aria-hidden={!detailsOpen}
              inert={!detailsOpen}
            >
              <div ref={detailsRef} className="market-card-details">
                <Card3DItem translateZ={30} className="market-card-details-label-layer">
                  <p className="market-card-details-label">QUICK DETAILS</p>
                </Card3DItem>
                <Card3DItem translateZ={40} className="market-card-description-layer">
                  <p className="market-card-description">{dish.description}</p>
                </Card3DItem>
                <Card3DItem translateZ={30} className="market-card-ingredients-layer">
                  <p className="market-card-ingredients"><strong>Ingredients</strong>{dish.ingredients}</p>
                </Card3DItem>
              </div>
            </Card3DItem>
          </div>
        </Card3DBody>
      </Card3D>
    </div>
  );
}

export default function CircularMenuCarousel({
  dishes,
  addedId,
  canAdd,
  paused,
  onAdd,
}: {
  dishes: Dish[];
  addedId: string;
  canAdd: (dish: Dish) => boolean;
  paused: boolean;
  onAdd: (dish: Dish, image: HTMLImageElement | null) => void;
}) {
  const controlsRef = useRef<CircularCarouselControls | null>(null);
  const activeDetailsRef = useRef<{ id: string; dishes: Dish[] } | null>(null);
  const [activeDetails, setActiveDetails] = useState<{ id: string; dishes: Dish[] } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeDetailsKey = activeDetails?.dishes === dishes ? activeDetails.id : null;
  const items = useMemo<CircularCarouselItem[]>(
    () => dishes.map(dish => ({
      src: dishCardImage(dish),
      previewSrc: dishPreviewImage(dish),
      alt: dish.name,
      title: dish.name,
      subtitle: dish.category,
    })),
    [dishes],
  );

  const dismissDetails = useCallback(() => {
    activeDetailsRef.current = null;
    setActiveDetails(null);
  }, []);

  const toggleDetails = useCallback((id: string) => {
    const current = activeDetailsRef.current;
    const next = current?.id === id && current.dishes === dishes ? null : { id, dishes };
    activeDetailsRef.current = next;
    setActiveDetails(next);
  }, [dishes]);

  const handleCarouselChange = useCallback((index: number) => {
    dismissDetails();
    setActiveIndex(index);
  }, [dismissDetails]);

  useEffect(() => {
    if (!activeDetailsKey) return;
    const dismissOutside = (event: PointerEvent) => {
      const activeCard = document.querySelector<HTMLElement>(".market-food-card[data-details-open='true']");
      if (activeCard && event.target instanceof Node && !activeCard.contains(event.target)) {
        dismissDetails();
      }
    };
    document.addEventListener("pointerdown", dismissOutside, true);
    return () => document.removeEventListener("pointerdown", dismissOutside, true);
  }, [activeDetailsKey, dismissDetails]);

  const renderFoodCard = useCallback((_: CircularCarouselItem, index: number, active: boolean, moving: boolean) => {
    const dish = dishes[index];
    if (!dish) return null;
    return (
      <FoodCard
        key={dish.id}
        dish={dish}
        active={active}
        moving={moving}
        added={addedId === dish.id}
        addDisabled={!canAdd(dish)}
        detailsOpen={activeDetailsKey === dish.id}
        onToggleDetails={toggleDetails}
        onCloseDetails={dismissDetails}
        onAdd={onAdd}
      />
    );
  }, [addedId, canAdd, dishes, dismissDetails, onAdd, activeDetailsKey, toggleDetails]);

  const advance = (direction: -1 | 1) => {
    dismissDetails();
    if (direction < 0) controlsRef.current?.previous();
    else controlsRef.current?.next();
  };

  return (
    <section className="market-slider" aria-label="Menu dishes">
      <div className="market-carousel-stage">
        <CircularCarousel
          items={items}
          preset="cylinder"
          intro="rise"
          cardWidth={330}
          aspectRatio={0.88}
          speed={14}
          captions={false}
          gap={25}
          tilt={-5}
          curve={1}
          perspective={2500}
          autoplay="drift"
          interval={3}
          direction="left"
          momentum={0.6}
          snap
          pauseOnHover
          focusOnClick
          draggable
          parallax={0.3}
          stretch={0.5}
          fadeColor="#292319"
          depthFade={0.55}
          innerShade={0.6}
          cornerRadius={18}
          paused={paused || activeDetailsKey !== null}
          controlsRef={controlsRef}
          ariaLabel="Menu dish carousel. Use the left and right arrow keys to navigate."
          onChange={handleCarouselChange}
          renderItem={renderFoodCard}
          renderRadius={4}
          className={`market-circular-carousel${dishes.length > 3 ? " market-circular-carousel-many" : ""}`}
        />
      </div>
      <div className="market-slider-controls">
        <button type="button" className="ui-round-control" aria-label="Previous dish" disabled={dishes.length < 2} onClick={() => advance(-1)}>
          <ArrowLeft size={18} />
        </button>
        <span>{dishes.length === 1 ? "ONE DISH" : `${String(activeIndex + 1).padStart(2, "0")} / ${String(dishes.length).padStart(2, "0")}`}</span>
        <button type="button" className="ui-round-control" aria-label="Next dish" disabled={dishes.length < 2} onClick={() => advance(1)}>
          <ArrowRight size={18} />
        </button>
      </div>
      <p className="market-slider-hint">Drag, swipe, or use the arrows to explore</p>
    </section>
  );
}
