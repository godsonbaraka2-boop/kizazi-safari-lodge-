import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import PhoneInput, { isValidPhoneNumber, type Value } from "react-phone-number-input";

import { LanguageSwitcher, useT } from "@/lib/i18n";
import { usePiAuth } from "@/lib/use-pi-auth";
import { usePiPayment } from "@/lib/use-pi-payment";
import { saveBooking, recordPiPayment, checkRoomAvailability, listOccupiedRooms } from "@/lib/bookings.functions";
import { createDiningOrder } from "@/lib/dining.functions";
import { getPiAccessToken } from "@/lib/pi-session";
import { DiningCheckout, type DiningDetails } from "@/components/DiningCheckout";
import heroImg from "@/assets/hero.jpg";
import mountMeruHero from "@/assets/mount-meru-lodge-sunset.jpg";
import roomSavannah from "@/assets/room-savannah.jpg";
import roomAcacia from "@/assets/room-acacia.jpg";
import roomKilimanjaro from "@/assets/room-kilimanjaro.jpg";
import roomManyara from "@/assets/room-manyara.jpg";
import roomNgorongoro from "@/assets/room-ngorongoro.jpg";
import lodgeMainBuilding from "@/assets/lodge-main-building.jpg";
import { PiAdBanner } from "@/components/PiAdBanner";
import tourDrive from "@/assets/tour-drive.jpg";
import tourBalloon from "@/assets/tour-balloon.jpg";
import foodMshikaki from "@/assets/food-mshikaki.jpg";
import facilitySpa from "@/assets/facility-spa.jpg";
import facilityPool from "@/assets/facility-pool.jpg";
import facilityDeck from "@/assets/facility-deck.jpg";
import facilityBoma from "@/assets/facility-boma.jpg";
import tourSafariVehicle from "@/assets/tour-safari-vehicle.jpg";
import cultureMaasai from "@/assets/culture-maasai.jpg";
import lodgeCoffeeWorkspace from "@/assets/lodge-coffee-workspace.jpg";
import foodMandazi from "@/assets/food/mandazi.jpg";
import foodChapatiBeans from "@/assets/food/chapati-beans.jpg";
import foodOmelette from "@/assets/food/omelette.jpg";
import foodPancakes from "@/assets/food/pancakes.jpg";
import foodFruitPlatter from "@/assets/food/fruit-platter.jpg";
import foodNyamaChoma from "@/assets/food/nyama-choma.jpg";
import foodPilau from "@/assets/food/pilau.jpg";
import foodCoconutFish from "@/assets/food/coconut-fish.jpg";
import foodUgaliSukuma from "@/assets/food/ugali-sukuma.jpg";
import foodPizza from "@/assets/food/pizza.jpg";
import foodBurger from "@/assets/food/burger.jpg";
import foodPasta from "@/assets/food/pasta.jpg";
import foodCaesar from "@/assets/food/caesar.jpg";
import foodVegCurry from "@/assets/food/veg-curry.jpg";
import foodCoffee from "@/assets/food/coffee.jpg";
import foodChai from "@/assets/food/chai.jpg";
import foodMangoJuice from "@/assets/food/mango-juice.jpg";
import foodBaobab from "@/assets/food/baobab.jpg";
import foodCocktail from "@/assets/food/cocktail.jpg";
import lodgeOffice from "@/assets/lodge-office.jpg";
import lodgeKitchen from "@/assets/lodge-kitchen.jpg";
import lodgePool from "@/assets/lodge-pool.jpg";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kizazi Safari Lodge — Serengeti, Tanzania" },
      {
        name: "description",
        content:
          "Luxury safari lodge in the Serengeti, Tanzania. Book rooms, order food and game drives directly via WhatsApp.",
      },
      { property: "og:title", content: "Kizazi Safari Lodge — Serengeti, Tanzania" },
      {
        property: "og:description",
        content:
          "Luxury tented suites, authentic cuisine and guided safaris. Booking via WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const WA = "255654617865";
const wa = (msg: string) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

// Pi Network pricing: Global Consensus Value (GCV) benchmark
import { toPiAmount } from "@/lib/prices";
const toPi = (usd: number) =>
  `${toPiAmount(usd).toLocaleString("en-US", { maximumSignificantDigits: 3 })} π`;

function Index() {
  const { t } = useT();
  const { user: piUser, loading: piLoading, signIn: piSignIn, signOut: piSignOut } = usePiAuth();
  const { pay: piPay, paying: piPaying } = usePiPayment();
  const [payingItem, setPayingItem] = useState<string | null>(null);
  const [payingTour, setPayingTour] = useState<string | null>(null);
  const [tourPeople, setTourPeople] = useState<Record<string, number>>({});
  const logPayment = useServerFn(recordPiPayment);
  const sendToKitchen = useServerFn(createDiningOrder);
  const [diningItem, setDiningItem] = useState<{ name: string; piAmount: number } | null>(null);
  const [diningError, setDiningError] = useState<string | null>(null);

  const savePaymentRecord = async (
    kind: "room" | "food" | "tour",
    itemName: string,
    amountPi: number,
    res: { paymentId?: string; txid?: string },
    quantity?: number,
  ) => {
    try {
      await logPayment({
        data: {
          kind,
          itemName,
          amountPi,
          quantity,
          guestName: piUser ? `@${piUser.username}` : undefined,
          paymentId: res?.paymentId ?? "",
          txid: res?.txid,
        },
      });
    } catch (err) {
      console.error("Could not record payment", err);
    }
  };


  const handleTourPay = async (tour: { name: string; piAmount: number }) => {
    setPayingTour(tour.name);
    const people = tourPeople[tour.name] ?? 1;
    const total = Number((tour.piAmount * people).toPrecision(6));
    try {
      const res = await piPay({
        amount: total,
        memo: `Kizazi Lodge — ${tour.name} × ${people}`,
        metadata: { kind: "tour_booking", tour: tour.name, people },
      });
      await savePaymentRecord("tour", tour.name, total, res, people);
      window.open(
        wa(
          `Hello, I just paid ${total} π for the "${tour.name}" safari (${people} ${people === 1 ? "person" : "people"}) via Pi Network. Payment ID: ${res.paymentId}, txid: ${res.txid}. Please confirm my booking.`,
        ),
        "_blank",
      );
    } catch {
      /* surfaced via hook */
    } finally {
      setPayingTour(null);
    }
  };


  const handleMenuPay = async (item: { name: string; piAmount: number }, details: DiningDetails) => {
    const { guestRoom, quantity } = details;
    setDiningError(null);
    if (!piUser) {
      setDiningError("Please sign in with Pi to order food.");
      void piSignIn();
      return;
    }
    const guestName = `@${piUser.username}`;
    const amount = Number((item.piAmount * quantity).toPrecision(6));

    setPayingItem(item.name);
    try {
      const res = await piPay({
        amount,
        memo: `Kizazi Lodge — ${item.name} x${quantity}`,
        metadata: { kind: "food_order", item: item.name, quantity, room: guestRoom, guestName },
      });
      await savePaymentRecord("food", item.name, amount, res, quantity);
      try {
        const saved = await sendToKitchen({
          data: {
            itemName: item.name,
            quantity,
            guestRoom,
            accessToken: getPiAccessToken(),
            totalPi: amount,
            paymentId: res?.paymentId ?? "",
            txid: res?.txid,
          },
        });
        if (!saved.ok) throw new Error(saved.message ?? "The kitchen could not receive your order.");
      } catch (err) {
        console.error("Could not send order to kitchen", err);
        setDiningError(`Payment received but the order could not be saved. Contact us with payment ID: ${res.paymentId}. Do not pay again.`);
        return;
      }
      window.open(
        wa(
          `Hello, I'm ${guestName}. I just paid ${amount} π for "${item.name}" x${quantity} (room: ${guestRoom}) via Pi Network. Payment ID: ${res.paymentId}, txid: ${res.txid}. The kitchen has my order.`,
        ),
        "_blank",
      );
      setDiningItem(null);
    } catch (err) {
      setDiningError(err instanceof Error ? err.message : "Payment failed. Please try again.");
    } finally {
      setPayingItem(null);
    }
  };


  const [bookRoom, setBookRoom] = useState<string | null>(null);
  const [occupied, setOccupied] = useState<string[]>([]);
  const fetchOccupied = useServerFn(listOccupiedRooms);
  useEffect(() => {
    fetchOccupied()
      .then((r) => setOccupied(r.rooms))
      .catch(() => setOccupied([]));
  }, [fetchOccupied, bookRoom]);
  return (
    <div className="min-h-screen bg-sand-50 text-earth-900 font-sans selection:bg-savannah/20">
      {diningItem && <DiningCheckout key={diningItem.name} item={diningItem} username={piUser?.username ?? null} onSignIn={() => { void piSignIn(); }} busy={payingItem !== null} error={diningError} onClose={() => setDiningItem(null)} onPay={(details) => handleMenuPay(diningItem, details)} />}
      {/* Header */}
      <header className="sticky top-0 z-40 bg-sand-50/80 backdrop-blur-md border-b border-earth-900/5 px-6 py-4 flex justify-between items-center gap-4">
        <div className="text-xl font-bold tracking-tighter uppercase font-display italic">
          Kizazi Lodge
        </div>
        <nav className="hidden md:flex gap-6 text-xs font-medium uppercase tracking-widest">
          <a href="#rooms" className="hover:text-savannah transition-colors">{t("nav.rooms")}</a>
          <a href="#facilities" className="hover:text-savannah transition-colors">{t("nav.facilities")}</a>
          <a href="#book" className="hover:text-savannah transition-colors">{t("nav.book")}</a>
          <a href="#menu" className="hover:text-savannah transition-colors">{t("nav.dining")}</a>
          <a href="#tours" className="hover:text-savannah transition-colors">{t("nav.safaris")}</a>
          <a href="#culture" className="hover:text-savannah transition-colors">{t("nav.culture")}</a>
          <a href="#gallery" className="hover:text-savannah transition-colors">{t("nav.gallery")}</a>
          <a href="#contact" className="hover:text-savannah transition-colors">{t("nav.contact")}</a>
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {piUser ? (
            <button
              onClick={piSignOut}
              title={`Signed in as @${piUser.username} — click to sign out`}
              className="flex items-center gap-2 text-[11px] font-semibold text-savannah hover:opacity-80 transition-opacity"
            >
              <span className="w-7 h-7 rounded-full bg-savannah text-sand-50 flex items-center justify-center text-[11px] font-bold uppercase">
                {piUser.username.slice(0, 2)}
              </span>
              <span className="hidden sm:inline">@{piUser.username}</span>
            </button>
          ) : (
            <button
              onClick={() => void piSignIn()}
              disabled={piLoading}
              className="text-[10px] font-medium uppercase tracking-widest text-sand-50 bg-savannah rounded-full px-3 py-1.5 hover:bg-savannah/90 transition-colors disabled:opacity-60"
            >
              {piLoading ? t("header.connecting") : t("header.signIn")}
            </button>
          )}
        </div>
      </header>


      {/* Hero */}
      <section className="relative h-[85vh] overflow-hidden bg-earth-900">
        <img
          src={mountMeruHero}
          alt="Mount Meru in Arusha, Tanzania, with a luxury safari lodge in the foreground at sunset"
          width={1792}
          height={1008}
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-earth-900 via-transparent to-transparent" />
        <div className="absolute bottom-12 px-6 max-w-2xl animate-fade-up">
          <span className="inline-block mb-3 px-2 py-1 bg-savannah text-white text-[10px] font-bold tracking-widest uppercase">
            Arusha
          </span>
          <h1 className="text-5xl md:text-6xl font-display italic text-white mb-4 text-balance leading-[1.1]">
            Kizazi Safari Lodge - Arusha
          </h1>
          <p className="text-white/70 text-sm mb-6">
            Experience the beauty of Arusha, Tanzania
          </p>
          <a
            href={wa("Hello! I would like to enquire about a stay at Kizazi Safari Lodge.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-white text-earth-900 px-8 py-4 rounded-full font-semibold transition-transform active:scale-95"
          >
            <span>{t("hero.book")}</span>
            <span className="text-xs font-normal opacity-50 italic border-l border-earth-900/20 pl-3">
              {t("hero.viaWa")}
            </span>
          </a>

        </div>
      </section>

      {/* Signature Lodge Building */}
      <section className="relative bg-earth-900 text-white">
        <img
          src={lodgeMainBuilding}
          alt="Kizazi Safari Lodge signature African-inspired main building at sunset"
          loading="lazy"
          width={1024}
          height={1024}
          className="w-full h-[60vh] object-cover opacity-90"
        />
        <div className="max-w-3xl mx-auto px-6 py-14 text-center">
          <span className="inline-block mb-3 px-2 py-1 bg-savannah text-white text-[10px] font-bold tracking-widest uppercase">
            The Lodge
          </span>
          <h2 className="text-3xl md:text-4xl font-display italic mb-3">
            A landmark of African hospitality
          </h2>
          <p className="text-white/70 text-sm md:text-base">
            Hand-crafted thatched roofs, carved wooden pillars and Maasai stonework — our grand
            main lodge welcomes you into the heart of the Serengeti.
          </p>
        </div>
      </section>
      <PiAdBanner />
      {/* Rooms */}
      {/* Booking form — placed right after the lodge showcase, above the rooms */}
      <section id="book" className="px-6 py-20 bg-earth-900 text-white scroll-mt-20">
        <div className="max-w-xl mx-auto">
          <span className="inline-block mb-3 px-2 py-1 bg-savannah text-white text-[10px] font-bold tracking-widest uppercase">
            {t("book.badge")}
          </span>
          <h2 className="text-3xl md:text-4xl font-display italic mb-2">{t("book.title")}</h2>
          <p className="text-white/60 text-sm mb-4">{t("book.subtitle")}</p>
          <div className="mb-8 rounded-2xl border border-savannah/40 bg-savannah/10 px-5 py-4 text-sm text-white/80">
            <p className="font-semibold text-white mb-1">How to book</p>
            <p>
              Browse our{" "}
              <a href="#rooms" className="underline text-savannah">
                rooms below
              </a>{" "}
              first, then come back here and complete this form to confirm your stay. Your booking
              is only reserved once the form is submitted and paid with Pi.
            </p>
          </div>

          <BookingForm />
        </div>
      </section>

      <section id="rooms" className="px-6 py-20 bg-white scroll-mt-20">
        <div className="mb-10 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-display italic mb-2">{t("rooms.title")}</h2>
          <p className="text-earth-900/60 text-sm">{t("rooms.subtitle")}</p>
        </div>


        <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-10">
          {ROOMS.map((r) => (
            <article key={r.name} className="group">
              <div className="relative">
              {occupied.includes(r.name) && (
                <span className="absolute top-3 left-3 z-10 rounded-full bg-destructive text-destructive-foreground px-3 py-1 text-[10px] font-bold uppercase tracking-widest shadow">
                  ● Paid · Occupied today
                </span>
              )}
              <img
                src={r.img}
                alt={r.alt}
                loading="lazy"
                width={1024}
                height={1280}
                className="w-full aspect-[4/5] object-cover rounded-2xl mb-4 bg-sand-100"
              />
              </div>
              <div className="flex justify-between items-start mb-2 gap-3">
                <h3 className="text-xl font-bold">{r.name}</h3>
                <div className="font-mono text-sm bg-sand-100 px-2 py-1 whitespace-nowrap">
                  {r.price}{" "}
                  <span className="text-[10px] opacity-50">/{t("rooms.night")}</span>
                </div>

              </div>
              <p className="text-sm text-earth-900/70 mb-4">{r.desc}</p>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={wa(`Hello, I would like to book the ${r.name}. Please share availability and details.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-4 border border-earth-900/10 text-center rounded-xl font-medium text-sm hover:bg-earth-900 hover:text-white transition-colors"
                >
                  {t("rooms.enquire")}

                </a>
                <button
                  type="button"
                  onClick={() => setBookRoom(r.name)}
                  className="py-4 rounded-xl font-medium text-sm bg-savannah text-white hover:bg-savannah/90 transition-colors"
                >
                  {`${t("rooms.pay")} ${r.piAmount} π`}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {bookRoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Book ${bookRoom}`}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-earth-900/70 backdrop-blur-sm p-0 sm:p-6"
        >
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-earth-900 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-savannah">Book your stay</p>
                <h3 className="text-2xl font-display italic text-white">{bookRoom}</h3>
                <p className="text-xs text-white/60 mt-1">Choose your check-in and check-out dates before paying.</p>
              </div>
              <button
                type="button"
                onClick={() => setBookRoom(null)}
                aria-label="Close"
                className="text-white/60 hover:text-white text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <BookingForm key={bookRoom} initialRoom={bookRoom} />
          </div>
        </div>
      )}

      {/* Lodge office and kitchen */}
      <section aria-labelledby="lodge-operations-title" className="bg-earth-900 text-white">
        <h2 id="lodge-operations-title" className="sr-only">Lodge office and kitchen</h2>
        <article className="grid lg:grid-cols-2 items-stretch">
          <div className="relative min-h-[360px] lg:min-h-[560px] overflow-hidden">
            <img
              src={lodgeOffice}
              alt="Guest Services and Lodge Office building at Kizazi Safari Lodge"
              loading="lazy"
              width={1536}
              height={1024}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center px-6 py-14 md:px-14 lg:px-16">
            <div className="max-w-xl">
              <span className="mb-4 inline-block bg-savannah px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white">
                Guest Services
              </span>
              <h3 className="mb-5 font-display text-3xl italic md:text-5xl">
                Guest Services &amp; Lodge Office
              </h3>
              <p className="text-sm leading-7 text-white/70 md:text-base">
                The welcoming heart of your stay. Our reception and lodge team are here for
                check-in, safari planning, travel assistance and every detail that makes your
                Serengeti journey effortless.
              </p>
            </div>
          </div>
        </article>

        <article className="grid lg:grid-cols-2 items-stretch border-t border-white/10">
          <div className="relative min-h-[360px] overflow-hidden lg:order-2 lg:min-h-[560px]">
            <img
              src={lodgeKitchen}
              alt="Modern professional kitchen building at Kizazi Safari Lodge"
              loading="lazy"
              width={1536}
              height={1024}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center bg-sand-100 px-6 py-14 text-earth-900 md:px-14 lg:px-16">
            <div className="max-w-xl lg:ml-auto">
              <span className="mb-4 inline-block bg-savannah px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white">
                Culinary House
              </span>
              <h3 className="mb-5 font-display text-3xl italic md:text-5xl">The Kizazi Kitchen</h3>
              <p className="text-sm leading-7 text-earth-900/70 md:text-base">
                A modern culinary workspace where fresh Tanzanian ingredients meet refined
                technique. Our chefs prepare every meal in a spotless open kitchen designed for
                quality, flavour and warm safari hospitality.
              </p>
            </div>
          </div>
        </article>

        <article className="grid lg:grid-cols-2 items-stretch border-t border-white/10">
          <div className="relative min-h-[360px] overflow-hidden lg:min-h-[560px]">
            <img
              src={lodgePool}
              alt="Modern infinity swimming pool overlooking the Arusha plains at dusk at Kizazi Safari Lodge"
              loading="lazy"
              width={1536}
              height={1024}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center px-6 py-14 md:px-14 lg:px-16">
            <div className="max-w-xl">
              <span className="mb-4 inline-block bg-savannah px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white">
                Pool &amp; Leisure
              </span>
              <h3 className="mb-5 font-display text-3xl italic md:text-5xl">
                The Infinity Pool
              </h3>
              <p className="text-sm leading-7 text-white/70 md:text-base">
                Our sparkling modern infinity pool appears to melt into the Arusha horizon, with
                Mount Meru rising beyond it.
                Swim at sunrise, cool off after a game drive and watch the sky burn orange at
                dusk from a comfortable lounger, with drinks and towels served poolside.
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* Facilities / Attractions */}
      <section id="facilities" className="bg-sand-100 px-6 py-20 scroll-mt-20">
        <div className="mb-10 max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-display italic mb-2">{t("facilities.title")}</h2>
          <p className="text-earth-900/60 text-sm">{t("facilities.subtitle")}</p>
        </div>


        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FACILITIES.map((f) => (
            <article key={f.name} className="bg-white rounded-2xl overflow-hidden border border-earth-900/5 flex flex-col group">
              <img
                src={f.img}
                alt={f.alt}
                loading="lazy"
                width={1024}
                height={1280}
                className="w-full aspect-[4/5] object-cover bg-sand-100 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-bold text-sm mb-1">{f.name}</h3>
                <p className="text-xs text-earth-900/60 mb-4 flex-1">{f.desc}</p>
                <a
                  href={wa(`Hello, I am interested in the ${f.name}. Please share more details.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center text-[10px] font-bold uppercase tracking-widest py-3 border border-earth-900/10 rounded-xl hover:bg-earth-900 hover:text-white transition-colors"
                >
                  {t("rooms.enquire")}

                </a>
              </div>
            </article>
          ))}
        </div>
      </section>


      {/* Menu */}
      <section id="menu" className="bg-sand-100 px-6 py-20 scroll-mt-20">

        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display italic mb-2">{t("menu.title")}</h2>
          <p className="text-earth-900/50 text-xs uppercase tracking-widest font-medium">
            {t("menu.subtitle")}
          </p>
        </div>


<PiAdBanner />

        <div className="max-w-5xl mx-auto">
          {MENU.map((section) => (
            <div key={section.titleKey} className="mb-12 last:mb-0">
              <h4 className="text-savannah font-bold text-[11px] tracking-widest uppercase mb-5 text-center">
                {t(section.titleKey)}
              </h4>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {section.items.map((item) => (
                  <article
                    key={item.name}
                    className="bg-white rounded-2xl overflow-hidden border border-earth-900/5 flex flex-col"
                  >
                    <img
                      src={item.img}
                      alt={item.name}
                      loading="lazy"
                      width={1024}
                      height={768}
                      className="w-full aspect-[4/3] object-cover bg-sand-100"
                    />
                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex justify-between items-start gap-3 mb-1">
                        <p className="font-bold text-sm leading-tight">{item.name}</p>
                        <span className="font-mono text-xs whitespace-nowrap text-savannah font-bold">
                          {item.price}
                        </span>
                      </div>
                      <p className="text-xs text-earth-900/60 mb-4 flex-1">{item.desc}</p>
                      <button
                        type="button"
                        onClick={() => { setDiningError(null); setDiningItem(item); }}
                        disabled={piPaying && payingItem === item.name}
                        className="mt-auto w-full py-3 rounded-xl font-bold uppercase text-[11px] tracking-widest bg-savannah text-white hover:bg-savannah/90 transition-colors disabled:opacity-60"
                      >
                        {piPaying && payingItem === item.name
                          ? "…"
                          : `${t("rooms.pay")} ${item.piAmount} π`}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
          <a
            href={wa("Hello, I would like to place a food order. Please send the full menu and prices.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 flex items-center justify-center gap-2 bg-earth-900 hover:bg-earth-900/90 text-white max-w-md mx-auto py-4 rounded-xl font-bold uppercase text-xs tracking-widest transition-colors"
          >
            {t("menu.order")}
          </a>
        </div>
      </section>


      {/* Tours */}
      <section id="tours" className="px-6 py-20 scroll-mt-20">
        <h2 className="text-3xl md:text-4xl font-display italic mb-10 text-center">
          {t("tours.title")}
        </h2>
        <div className="flex overflow-x-auto gap-4 -mx-6 px-6 pb-6 no-scrollbar snap-x snap-mandatory">
          {TOURS.map((tour) => (
            <article
              key={tour.name}
              className="min-w-[280px] sm:min-w-[320px] bg-white rounded-2xl overflow-hidden border border-earth-900/5 snap-start flex flex-col"
            >
              <img
                src={tour.img}
                alt={tour.alt}
                loading="lazy"
                width={800}
                height={544}
                className="w-full aspect-video object-cover bg-sand-100"
              />
              <div className="p-6 flex flex-col flex-1">
                <h4 className="font-bold mb-2">{tour.name}</h4>
                <p className="text-xs text-earth-900/60 mb-4">{tour.meta}</p>
                <p className="font-mono text-savannah text-sm mb-4">{tour.price}</p>
                <div className="mt-auto flex flex-col gap-2">
                  <label className="flex items-center justify-between gap-2 text-xs text-earth-900/70">
                    <span>People</span>
                    <select
                      aria-label={`Number of people for ${tour.name}`}
                      value={tourPeople[tour.name] ?? 1}
                      onChange={(e) => setTourPeople((p) => ({ ...p, [tour.name]: Number(e.target.value) }))}
                      className="border border-earth-900/10 rounded-lg px-2 py-1 bg-white"
                    >
                      {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleTourPay(tour)}
                    disabled={piPaying && payingTour === tour.name}
                    className="text-center text-xs font-bold uppercase tracking-widest py-3 bg-savannah text-white rounded-xl hover:bg-earth-900 transition-colors disabled:opacity-60"
                  >
                    {piPaying && payingTour === tour.name
                      ? "…"
                      : `${t("rooms.pay")} ${Number((tour.piAmount * (tourPeople[tour.name] ?? 1)).toPrecision(6))} π`}
                  </button>
                  <a
                    href={wa(`Hello, I would like more information about the "${tour.name}" safari.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-center text-xs font-bold uppercase tracking-widest py-3 border border-earth-900/10 rounded-xl hover:bg-earth-900 hover:text-white transition-colors"
                  >
                    {t("tours.enquire")}
                  </a>
                </div>

              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Culture & Remote Work */}
      <section id="culture" className="bg-sand-100 px-6 py-20 scroll-mt-20">
        <div className="max-w-5xl mx-auto text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display italic mb-2">{t("culture.title")}</h2>
          <p className="text-earth-900/60 text-sm max-w-xl mx-auto">{t("culture.subtitle")}</p>
        </div>
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
          <article className="group relative overflow-hidden rounded-3xl bg-earth-900">
            <img
              src={cultureMaasai}
              alt="Maasai elders in traditional red shuka robes and beaded jewelry at sunset"
              loading="lazy"
              width={1280}
              height={832}
              className="w-full aspect-[4/3] object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-earth-900 via-earth-900/60 to-transparent p-6 pt-16">
              <span className="text-[10px] uppercase tracking-widest text-savannah font-bold">
                Maasai Heritage
              </span>
              <h3 className="text-white font-display italic text-2xl mt-1">
                Traditional Boma Experience
              </h3>
            </div>
          </article>
          <article className="group relative overflow-hidden rounded-3xl bg-earth-900">
            <img
              src={lodgeCoffeeWorkspace}
              alt="Tourists with laptops and a steaming coffee cup on a wooden deck overlooking the savannah"
              loading="lazy"
              width={1280}
              height={832}
              className="w-full aspect-[4/3] object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-earth-900 via-earth-900/60 to-transparent p-6 pt-16">
              <span className="text-[10px] uppercase tracking-widest text-savannah font-bold">
                Coffee · Wi-Fi · Wild Views
              </span>
              <h3 className="text-white font-display italic text-2xl mt-1">
                Work Remotely from the Savannah
              </h3>
            </div>
          </article>
        </div>
      </section>


      {/* Gallery */}
      <section id="gallery" className="px-6 py-20 bg-white scroll-mt-20">
        <h2 className="text-3xl md:text-4xl font-display italic mb-10">{t("gallery.title")}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-5xl">
          {[heroImg, lodgeMainBuilding, cultureMaasai, roomSavannah, roomKilimanjaro, lodgeCoffeeWorkspace, tourSafariVehicle, roomManyara, roomNgorongoro, roomAcacia, facilitySpa, facilityPool, tourDrive, facilityDeck, facilityBoma, tourBalloon, foodMshikaki].map(

            (src, i) => (
              <img
                key={i}
                src={src}
                alt={`Kizazi Lodge photo ${i + 1}`}
                loading="lazy"
                className={`w-full object-cover rounded-xl bg-sand-100 ${
                  i % 5 === 0 ? "aspect-[3/4]" : "aspect-square"
                }`}
              />
            ),
          )}
        </div>
      </section>

      {/* Need Help */}
      <section id="help" className="bg-sand-100 px-6 py-16 scroll-mt-20">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-earth-900/5 p-8 text-center">
          <h3 className="text-2xl font-display italic mb-2">{t("help.title")}</h3>
          <p className="text-earth-900/60 text-sm mb-6">
            {t("help.subtitle")}
          </p>

          <div className="space-y-2 text-sm">
            <p>
              <span className="text-savannah font-mono mr-2">E:</span>
              <a href="mailto:godsonbaraka2@gmail.com" className="underline hover:text-savannah">
                godsonbaraka2@gmail.com
              </a>
            </p>
            <p>
              <span className="text-savannah font-mono mr-2">P/WA:</span>
              <a href="tel:+255654617865" className="underline hover:text-savannah">
                +255 654 617 865
              </a>
            </p>
            <p className="text-earth-900/60 text-xs mt-4">
              Location: Northern Corridor, Arusha, Tanzania
            </p>
          </div>
        </div>
      </section>

      {/* Pi Integration Status */}
      <section id="pi-status" className="bg-white px-6 py-16 scroll-mt-20">
        <div className="max-w-2xl mx-auto rounded-3xl border border-earth-900/10 p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs uppercase tracking-widest text-earth-900/60">Pi Integration Status</span>
          </div>
          <h3 className="text-2xl font-display italic mb-6">
            Configured for Vercel Deployment
          </h3>
          <p className="text-sm text-earth-900/60 mb-6">
            These are the official URLs registered for this app in the Pi Developer Portal.
          </p>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-earth-900/50 uppercase text-xs tracking-widest mb-1">Production URL</dt>
              <dd className="break-all">
                <a
                  href="https://kizazilodgeuqc0446.pinet.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-savannah"
                >
                  https://kizazilodgeuqc0446.pinet.com
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-earth-900/50 uppercase text-xs tracking-widest mb-1">Repository</dt>
              <dd className="break-all">
                <a
                  href="https://github.com/godsonbaraka2-boop/kizazi-safari-lodge-"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-savannah"
                >
                  github.com/godsonbaraka2-boop/kizazi-safari-lodge-
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-earth-900/50 uppercase text-xs tracking-widest mb-1">Privacy Policy</dt>
              <dd className="break-all">
                <a
                  href="https://kizazilodgeuqc0446.pinet.com/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-savannah"
                >
                  https://kizazilodgeuqc0446.pinet.com/privacy-policy
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-earth-900/50 uppercase text-xs tracking-widest mb-1">Developer Contact</dt>
              <dd>
                <a href="mailto:godsonbaraka2@gmail.com" className="underline hover:text-savannah">
                  godsonbaraka2@gmail.com
                </a>
                {" · "}
                <a href="tel:+255654617865" className="underline hover:text-savannah">
                  +255 654 617 865
                </a>
              </dd>
            </div>
          </dl>
          <p className="text-xs text-earth-900/50 mt-6">
            Payments are processed via the Pi SDK. API keys are stored securely server-side.
          </p>
        </div>
      </section>

      {/* Contact / Footer */}
      <footer id="contact" className="bg-earth-900 text-white px-6 pt-20 pb-20 scroll-mt-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-display italic mb-6">{t("contact.title")}</h2>
          <div className="space-y-4 text-white/70 text-sm mb-12">
            <p className="flex items-center gap-3">
              <span className="text-savannah font-mono">T:</span>
              <a href="tel:+255654617865" className="hover:text-white">
                +255 654 617 865
              </a>
            </p>
            <p className="flex items-center gap-3">
              <span className="text-savannah font-mono">W:</span>
              <a
                href={wa("Hello, I have a question about Kizazi Safari Lodge.")}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Chat on WhatsApp
              </a>
            </p>
            <p className="flex items-center gap-3">
              <span className="text-savannah font-mono">A:</span> Northern Corridor, Arusha, Tanzania
            </p>
          </div>

          <div className="border-t border-white/10 pt-10 mb-10">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4 text-white/80">Contact Developer</h3>
            <div className="space-y-2 text-sm text-white/70">
              <p className="flex items-center gap-3">
                <span className="text-savannah font-mono">E:</span>
                <a href="mailto:godsonbaraka2@gmail.com" className="hover:text-white">
                  godsonbaraka2@gmail.com
                </a>
              </p>
              <p className="flex items-center gap-3">
                <span className="text-savannah font-mono">P/WA:</span>
                <a href="tel:+255654617865" className="hover:text-white">
                  +255 654 617 865
                </a>
              </p>
            </div>
          </div>

          <div className="aspect-video bg-white/5 rounded-2xl grid place-items-center border border-white/10 mb-12 overflow-hidden">
            <iframe
              title="Kizazi Lodge location map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=34.5%2C-2.7%2C35.3%2C-2.1&layer=mapnik"
              className="w-full h-full"
              loading="lazy"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-[10px] text-white/30 tracking-widest uppercase border-t border-white/10 pt-8">
            <p>© {new Date().getFullYear()} Kizazi Safari Lodge · Tanzania</p>
            <span className="hidden sm:inline">·</span>
            <a
              href="https://github.com/godsonbaraka2-boop/kizazi-safari-lodge-"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white/60 transition-colors"
            >
              Source code managed on Lovable platform
            </a>
            <span className="hidden sm:inline">·</span>
            <Link to="/privacy-policy" className="hover:text-white/60 transition-colors">
              Privacy Policy
            </Link>
            <span className="hidden sm:inline">·</span>
            <Link to="/terms" className="hover:text-white/60 transition-colors">
              Terms of Service
            </Link>
            <span className="hidden sm:inline">·</span>
            <Link to="/admin" className="hover:text-white/60 transition-colors">
              Staff
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const ROOMS = [
  {
    name: "Savannah Suite",
    price: toPi(330),
    piAmount: toPiAmount(330),
    desc: "King-size bed, private deck overlooking the Grumeti River, and an outdoor rainfall shower.",
    img: roomSavannah,
    alt: "Interior of the luxury Savannah Suite tent",
  },
  {
    name: "Acacia Family Villa",
    price: toPi(543),
    piAmount: toPiAmount(543),
    desc: "Two bedrooms, private plunge pool and personal butler service. Sleeps four guests.",
    img: roomAcacia,
    alt: "Acacia Family Villa with thatched roof and savannah views",
  },
  {
    name: "Kilimanjaro Suite",
    price: toPi(410),
    piAmount: toPiAmount(410),
    desc: "Panoramic window framing snow-capped Kilimanjaro, king bed and warm African textiles.",
    img: roomKilimanjaro,
    alt: "Kilimanjaro Suite bedroom with a view of Mount Kilimanjaro at sunrise",
  },
  {
    name: "Manyara Lake Villa",
    price: toPi(465),
    piAmount: toPiAmount(465),
    desc: "Four-poster bed and a private balcony overlooking Lake Manyara and its flamingos.",
    img: roomManyara,
    alt: "Manyara Lake Villa with balcony overlooking Lake Manyara",
  },
  {
    name: "Ngorongoro Crater Suite",
    price: toPi(620),
    piAmount: toPiAmount(620),
    desc: "Stone walls, fireplace and floor-to-ceiling windows opening onto the Ngorongoro Crater.",
    img: roomNgorongoro,
    alt: "Ngorongoro Crater Suite at dusk with panoramic crater view",
  },
];

type MenuItem = {
  name: string;
  desc: string;
  usd: number;
  img: string;
};

const menuItem = (
  name: string,
  desc: string,
  usd: number,
  img: string,
): MenuItem & { price: string; piAmount: number } => ({
  name,
  desc,
  usd,
  img,
  price: toPi(usd),
  piAmount: toPiAmount(usd),
});

const MENU = [
  {
    titleKey: "menu.breakfast",
    items: [
      menuItem("Mandazi & Ginger Tea", "East African doughnuts with spiced ginger tea", 7, foodMandazi),
      menuItem("Chapati & Beans", "Warm Swahili flatbread with slow-cooked coconut beans", 6, foodChapatiBeans),
      menuItem("Garden Omelette", "Free-range eggs, tomato, onion and fresh garden herbs", 8.5, foodOmelette),
      menuItem("Continental Pancakes", "Fluffy pancakes, honey, banana and passion fruit", 10, foodPancakes),
      menuItem("Fresh Tropical Fruit Platter", "Mango, pineapple, papaya, watermelon", 9, foodFruitPlatter),
    ],
  },
  {
    titleKey: "menu.tanzanian",
    items: [
      menuItem("Nyama Choma & Ugali", "Char-grilled beef with maize ugali, kachumbari salad", 22, foodNyamaChoma),
      menuItem("Mshikaki — Beef Skewers", "Char-grilled marinated beef skewers with pili-pili sauce", 17.5, foodMshikaki),
      menuItem("Chicken Pilau", "Aromatic spiced rice with free-range chicken and cloves", 15, foodPilau),
      menuItem("Coconut Fish Curry", "Pan-seared river fish in creamy coconut curry, coconut rice", 20, foodCoconutFish),
      menuItem("Ugali & Sukuma Wiki", "Maize ugali with sautéed collard greens, a Tanzanian classic", 10, foodUgaliSukuma),
    ],
  },
  {
    titleKey: "menu.international",
    items: [
      menuItem("Wood-fired Margherita Pizza", "San Marzano tomato, mozzarella, fresh basil", 16, foodPizza),
      menuItem("Serengeti Beef Burger & Fries", "Grass-fed beef, cheddar, caramelised onion, hand-cut fries", 18, foodBurger),
      menuItem("Grilled Chicken Pasta", "Penne, grilled chicken, sun-dried tomato in creamy pesto", 17, foodPasta),
      menuItem("Caesar Salad", "Crisp romaine, parmesan, croutons, house Caesar dressing", 12, foodCaesar),
      menuItem("Vegetable Curry & Rice", "Seasonal vegetable coconut curry with basmati rice", 13, foodVegCurry),
    ],
  },
  {
    titleKey: "menu.drinks",
    items: [
      menuItem("Kilimanjaro Single-Origin Coffee", "Freshly brewed Tanzanian arabica, served in a copper pot", 5, foodCoffee),
      menuItem("Spiced African Chai", "Black tea steeped with cardamom, cinnamon and ginger", 4, foodChai),
      menuItem("Fresh Mango & Passion Juice", "Cold-pressed, no added sugar", 6, foodMangoJuice),
      menuItem("Baobab Smoothie", "Baobab superfruit, banana and honey", 7, foodBaobab),
      menuItem("Serengeti Sundowner Cocktail", "Rum, hibiscus, ginger, fresh lime — a signature at dusk", 12, foodCocktail),
    ],
  },
];


const TOURS = [
  {
    name: "Sunrise Game Drive",
    meta: "5 hours · Morning · Bush coffee & tea",
    price: `${toPi(124)} / person`,
    piAmount: toPiAmount(124),
    img: tourSafariVehicle,
    alt: "Tourists on a green safari 4x4 photographing giraffes at sunrise",
  },
  {
    name: "Hot Air Balloon Safari",
    meta: "3 hours · Panoramic views · Champagne toast",
    price: `${toPi(465)} / person`,
    piAmount: toPiAmount(465),
    img: tourBalloon,
    alt: "Hot air balloon over the Serengeti plains",
  },
  {
    name: "Sundowner Bush Walk",
    meta: "2 hours · Evening · Maasai guide",
    price: `${toPi(70)} / person`,
    piAmount: toPiAmount(70),
    img: tourDrive,
    alt: "Guided sundowner bush walk",
  },
  {
    name: "Maasai Cultural Visit",
    meta: "3 hours · Traditional boma · Beadwork & song",
    price: `${toPi(55)} / person`,
    piAmount: toPiAmount(55),
    img: cultureMaasai,
    alt: "Maasai elders in traditional attire at a boma",
  },
];



const FACILITIES = [
  {
    name: "Bush Spa & Wellness",
    desc: "Open-air massages, herbal treatments and a calm deck overlooking the wild.",
    img: facilitySpa,
    alt: "Open-air safari lodge spa deck with savannah views",
  },
  {
    name: "Infinity Pool",
    desc: "Cool off in a pool that seems to merge into the endless Arusha plains, with Mount Meru glowing on the horizon.",
    img: facilityPool,
    alt: "Infinity pool overlooking the Arusha plains at sunset",
  },
  {
    name: "Sundowner Deck",
    desc: "An elevated timber deck to watch herds, sunsets and the big cats after dusk.",
    img: facilityDeck,
    alt: "Elevated safari lodge deck overlooking the savannah",
  },
  {
    name: "Maasai Cultural Boma",
    desc: "Experience Maasai song, beadwork and stories around a traditional fire circle.",
    img: facilityBoma,
    alt: "Traditional Maasai cultural boma at the lodge",
  },
];

function BookingForm({ initialRoom }: { initialRoom?: string } = {}) {
  const { pay: piPay, paying, error: piError } = usePiPayment();
  const storeBooking = useServerFn(saveBooking);
  const { user: bookingPiUser, signIn: bookingSignIn } = usePiAuth();
  const name = bookingPiUser ? `@${bookingPiUser.username}` : "";
  const [phone, setPhone] = useState<Value | undefined>();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [room, setRoom] = useState(initialRoom ?? ROOMS[0].name);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [paidRef, setPaidRef] = useState<string>("");
  const [taken, setTaken] = useState<string | null>(null);
  const [checkingAvail, setCheckingAvail] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  // Nightly rate follows the selected room (Pi at GCV).
  const PI_PER_NIGHT =
    ROOMS.find((r) => r.name === room)?.piAmount ?? ROOMS[0].piAmount;

  const nights = (() => {
    if (!checkIn || !checkOut) return 0;
    const ms = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    const n = Math.round(ms / 86400000);
    return n > 0 ? n : 0;
  })();

  const total = +(nights * PI_PER_NIGHT).toFixed(6);

  const verifyAvailability = useServerFn(checkRoomAvailability);

  // Live availability check whenever the room or dates change.
  useEffect(() => {
    if (!checkIn || !checkOut || nights < 1) {
      setTaken(null);
      return;
    }
    let active = true;
    setCheckingAvail(true);
    verifyAvailability({ data: { room, checkIn, checkOut } })
      .then((res) => {
        if (!active) return;
        setTaken(res.available ? null : (res.reason ?? "This room is not available."));
      })
      .catch(() => {
        if (active) setTaken("Could not verify availability. Please try again.");
      })
      .finally(() => {
        if (active) setCheckingAvail(false);
      });
    return () => {
      active = false;
    };
  }, [room, checkIn, checkOut, nights, verifyAvailability]);

  const makeCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `KIZ-${s}`;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim().slice(0, 80);
    if (!trimmedName) {
      setError("Please sign in with Pi to book.");
      void bookingSignIn();
      return;
    }
    if (phone && !isValidPhoneNumber(phone)) {
      return setError("Please choose your country and enter a valid phone number.");
    }
    if (!checkIn || !checkOut) return setError("Please choose your check-in and check-out dates.");
    if (nights < 1) return setError("Check-out must be after check-in.");
    if (guests < 1 || guests > 12) return setError("Number of guests must be between 1 and 12.");
    if (taken) return setError(taken);
    setError(null);

    const fullPhone = phone;
    const amount = total > 0 ? total : PI_PER_NIGHT;

    // Final authoritative check right before the Pi payment starts.
    try {
      const avail = await verifyAvailability({ data: { room, checkIn, checkOut } });
      if (!avail.available) {
        setTaken(avail.reason ?? "This room is not available.");
        return setError(avail.reason ?? "This room is not available.");
      }
    } catch {
      return setError("Could not verify availability. Please try again before paying.");
    }
    try {
      const res = await piPay({
        amount,
        memo: `Kizazi Lodge — ${room} (${nights} night${nights > 1 ? "s" : ""})`,
        metadata: {
          kind: "room_booking_form",
          room,
          name: trimmedName,
          ...(fullPhone ? { phone: fullPhone } : {}),
          checkIn,
          checkOut,
          guests,
          nights,
        },
      });
      const code = makeCode();
      try {
        const saved = await storeBooking({
          data: {
            confirmationCode: code,
            guestName: trimmedName,
            phone: fullPhone || undefined,
            checkIn,
            checkOut,
            nights: nights > 0 ? nights : 1,
            guests,
            room,
            pricePerNight: PI_PER_NIGHT,
            totalPi: amount,
            paymentId: res?.paymentId ?? "",
            txid: res?.txid,
            notes: notes.trim().slice(0, 500) || undefined,
          },
        });
        if (!saved.ok) {
          return setError(
            ("message" in saved && saved.message) ||
              "Payment received but the booking could not be saved. Please contact us on WhatsApp with your payment ID: " +
                res.paymentId,
          );
        }
      } catch (err) {
        console.error("Could not save booking", err);
        return setError(
          "Payment received but the booking could not be saved. Please contact us on WhatsApp with your payment ID: " +
            res.paymentId,
        );
      }
      setPaidRef(res.paymentId);
      setConfirmation(code);
    } catch {
      /* error surfaced via piError */
    }
  };

  const field =
    "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-savannah";
  const label = "block text-[10px] font-bold uppercase tracking-widest text-white/60 mb-2";

  if (confirmation) {
    const issued = new Date().toLocaleString();
    const waMsg =
      `*KIZAZI SAFARI LODGE — PAYMENT RECEIPT*\n\n` +
      `Booking Code: ${confirmation}\n` +
      `Guest: ${name}\n` +
      (phone ? `Phone: ${phone}\n` : "") +
      `Room: ${room}\n` +
      `Check-in: ${checkIn}\n` +
      `Check-out: ${checkOut}\n` +
      `Nights: ${nights} · Guests: ${guests}\n` +
      `Rate: ${PI_PER_NIGHT} π / night\n` +
      `Total Paid: ${total} π\n` +
      `Pi Payment ID: ${paidRef}\n` +
      `Issued: ${issued}\n\n` +
      `Status: PAID ✅ (verified with Pi Network)`;
    const rows: [string, string][] = [
      ["Guest", name],
      ...(phone ? ([["Phone", String(phone)]] as [string, string][]) : []),
      ["Room", room],
      ["Check-in", checkIn],
      ["Check-out", checkOut],
      ["Nights / Guests", `${nights} / ${guests}`],
      ["Rate", `${PI_PER_NIGHT} π / night`],
      ["Pi Payment ID", paidRef],
      ["Issued", issued],
    ];
    return (
      <div className="bg-sand-50 text-earth-900 rounded-2xl p-6 space-y-4" aria-label="Payment receipt">
        <div className="text-center border-b border-dashed border-earth-900/20 pb-4">
          <p className="text-[10px] uppercase tracking-[0.3em] text-earth-900/50">Kizazi Safari Lodge</p>
          <h3 className="text-2xl font-display italic">Payment Receipt</h3>
          <p className="mt-2 text-xs font-bold uppercase tracking-widest text-savannah">● Paid</p>
          <p className="mt-2 text-sm">Booking Confirmed! Code:</p>
          <p className="text-2xl font-mono font-bold tracking-widest">{confirmation}</p>
        </div>
        <dl className="space-y-2 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-earth-900/60">{k}</dt>
              <dd className="font-medium text-right break-all">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex justify-between border-t border-dashed border-earth-900/20 pt-3 text-base font-bold">
          <span>Total paid</span>
          <span>{total} π</span>
        </div>
        <a
          href={wa(waMsg)}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center bg-[#25D366] hover:bg-[#1ebe57] text-white py-4 rounded-xl font-bold uppercase text-xs tracking-widest transition-colors"
        >
          Send receipt to the lodge on WhatsApp
        </a>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(waMsg)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center border border-earth-900/20 py-3 rounded-xl font-bold uppercase text-[11px] tracking-widest"
        >
          Share receipt on WhatsApp
        </a>
        <p className="text-[11px] text-center text-earth-900/50">Show this code at check-in.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <p className={label}>Booking for</p>
        {bookingPiUser ? (
          <p className="text-sm text-white">Booking for: @{bookingPiUser.username}</p>
        ) : (
          <button type="button" onClick={() => void bookingSignIn()} className="text-sm text-savannah underline">
            Sign in with Pi to book
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="bf-in" className={label}>📅 Check-in</label>
          <input
            id="bf-in"
            type="date"
            value={checkIn}
            min={today}
            onChange={(e) => setCheckIn(e.target.value)}
            required
            aria-label="Select check-in date"
            placeholder="Select check-in date"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="bf-out" className={label}>📅 Check-out</label>
          <input
            id="bf-out"
            type="date"
            value={checkOut}
            min={checkIn || today}
            onChange={(e) => setCheckOut(e.target.value)}
            required
            aria-label="Select check-out date"
            placeholder="Select check-out date"
            className={field}
          />

        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="bf-guests" className={label}>Guests</label>
          <input
            id="bf-guests"
            type="number"
            min={1}
            max={12}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            required
            className={field}
          />
        </div>
        <div>
          <label htmlFor="bf-room" className={label}>Room</label>
          <select
            id="bf-room"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className={field}
          >
            {ROOMS.map((r) => (
              <option key={r.name} value={r.name} className="text-earth-900">
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="bf-phone" className={label}>Phone Number (Optional)</label>
        <PhoneInput
          id="bf-phone"
          international
          defaultCountry="TZ"
          countryCallingCodeEditable={false}
          value={phone}
          onChange={setPhone}
          autoComplete="tel"
          aria-label="International phone number"
          placeholder="+255 ..."
          className="international-phone-input"
        />
        <p className="mt-1 text-[10px] text-white/40">
          Only for airport transfer coordination on your arrival day. We will not use it for marketing.
        </p>
      </div>

      <div>
        <label htmlFor="bf-notes" className={label}>Notes (optional)</label>
        <textarea
          id="bf-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={400}
          rows={3}
          placeholder="Dietary requirements, airport transfers, special occasions…"
          className={field}
        />
      </div>

      {/* Booking Summary */}
      <div className="bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-center">
        {nights > 0 ? (
          <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
            GUESTS: <span className="text-white">{guests}</span>
            <span className="text-white/30 mx-2">|</span>
            NIGHTS: <span className="text-white">{nights}</span>
            <span className="text-white/30 mx-2">|</span>
            TOTAL: <span className="text-purple-300">{total} π</span>
          </p>
        ) : (
          <p className="text-xs font-medium text-white/60 italic">
            Please select your dates
          </p>
        )}
      </div>

      {(error || piError) && (
        <p className="text-sm text-red-300" role="alert">
          {error ?? piError}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={paying}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold uppercase text-xs tracking-widest transition-colors active:scale-[0.99]"
        >
          {paying ? "Processing payment…" : `PAY WITH PI — ${PI_PER_NIGHT} π`}
        </button>
        <p className="mt-2 text-[11px] text-white/50 text-center">
          Per night - {room}. Total will be shown after selecting your dates.
        </p>
      </div>
    </form>
  );
}


