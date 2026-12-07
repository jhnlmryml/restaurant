"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, Clock3, UsersRound } from "lucide-react";
import gsap from "gsap";
import { reserveTable } from "./actions";
import { initialBooking, isClosed, manilaNow, timeLabel, times, validateBooking, type Booking, type BookingErrors } from "./booking";

export function ReservationDesk() {
  const desk = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const confirmed = useRef<HTMLHeadingElement>(null);
  const inFlight = useRef(false);
  const submission = useRef({ id: "", snapshot: "" });
  const [booking, setBooking] = useState<Booking>(initialBooking);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const [pending, setPending] = useState(false);
  const [now, setNow] = useState({ date: "", time: "" });

  useEffect(() => {
    const updateClock = () => setNow(manilaNow());
    const initial = window.setTimeout(updateClock, 0);
    const clock = window.setInterval(updateClock, 60000);
    return () => { clearTimeout(initial); clearInterval(clock); };
  }, []);

  useLayoutEffect(() => {
    const scope = desk.current?.parentElement;
    if (!scope) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".reservation-title-lockup h1 b", { yPercent: 110, stagger: 0.09, duration: 0.75 })
        .from(".reservation-photo", { rotation: -7, y: 22, duration: 0.8 }, 0.12)
        .from(".reservation-ticket", { rotation: 1, y: 25, opacity: 0, duration: 0.65 }, 0.12)
        .from(".reservation-puso", { rotation: -12, scale: 0.9, duration: 0.6 }, 0.27);
    }, scope);
    return () => media.revert();
  }, []);

  useEffect(() => {
    if (!reference || !confirmed.current) return;
    confirmed.current.focus();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".reservation-receipt > *", { y: 10, opacity: 0, duration: 0.38, stagger: 0.045 });
    }, desk.current!);
    return () => mm.revert();
  }, [reference]);

  function change<K extends keyof Booking>(key: K, value: Booking[K]) {
    setBooking(old => ({ ...old, [key]: value, ...(key === "date" ? { time: "" } : {}) }));
    setErrors(old => ({ ...old, [key]: undefined, ...(key === "date" ? { time: undefined } : {}) }));
    setMessage("");
  }

  function showErrors(found: BookingErrors) {
    setErrors(found);
    const first = Object.keys(found)[0];
    form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const found = validateBooking(booking);
    if (Object.keys(found).length) { showErrors(found); return; }
    inFlight.current = true;
    setPending(true);
    setMessage("");
    try {
      const snapshot = JSON.stringify(booking);
      if (submission.current.snapshot !== snapshot) submission.current = { id: crypto.randomUUID(), snapshot };
      const result = await reserveTable(submission.current.id, booking);
      if (result.reference) setReference(result.reference);
      else if (result.errors) showErrors(result.errors);
      else setMessage(result.message || "Please try again.");
    } catch {
      setMessage("We couldn’t reach the booking desk. Please check your connection and try again.");
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }

  function fieldAttrs(key: keyof Booking) {
    return {
      id: "booking-" + key, name: key, value: booking[key],
      "aria-invalid": !!errors[key], "aria-describedby": errors[key] ? "error-" + key : undefined,
    };
  }
  function errorFor(key: keyof Booking) {
    return errors[key] && <span className="reservation-error" id={"error-" + key}>{errors[key]}</span>;
  }
  const closed = isClosed(booking.date);
  const available = times.filter(t => (booking.date !== now.date || t > now.time) && !closed);

  return (
    <section className="reservation-ticket" ref={desk} aria-label="Table booking">
      <div className="ticket-edition"><span>SALOOB <i>/</i> MANILA</span><span>DINING ROOM</span></div>
      {reference ? (
        <div className="reservation-receipt">
          <span className="receipt-fold"><span aria-hidden="true">✳</span> RESERVATION REQUEST</span>
          <h2 ref={confirmed} tabIndex={-1}>Salamat!</h2>
          <p>Your table request is in, {booking.name.trim().split(/\s+/)[0]}. Keep this slip for your records.</p>
          <dl>
            <div><dt>Booking ref.</dt><dd>{reference}</dd></div>
            <div><dt>Date</dt><dd>{new Date(booking.date + "T12:00:00Z").toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</dd></div>
            <div><dt>Time</dt><dd>{timeLabel(booking.time)} · Manila</dd></div>
            <div><dt>Party</dt><dd>{booking.guests} {booking.guests === "1" ? "guest" : "guests"}</dd></div>
          </dl>
          <Link href="/menu" className="reservation-submit">Explore the menu <ArrowUpRight size={20}/></Link>
          <button type="button" className="reservation-reset" onClick={() => {
            setReference(""); setBooking(initialBooking); setErrors({}); submission.current = { id: "", snapshot: "" };
            requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
          }}>Make another reservation</button>
        </div>
      ) : (
        <>
          <header className="ticket-title"><h2>Reserve a table</h2><p>Tuesday–Sunday <i>✳</i> 11 am–10 pm</p></header>
          <form ref={form} onSubmit={submit} noValidate>
            <fieldset disabled={pending}>
              <legend className="reservation-sr">Your visit</legend>
              <div className="reservation-visit">
                <label htmlFor="booking-date"><span><CalendarDays/> Date</span><input {...fieldAttrs("date")} type="date" min={now.date || undefined} required onChange={e => change("date", e.target.value)} />{errorFor("date")}</label>
                <label htmlFor="booking-time"><span><Clock3/> Time</span><div className="reservation-select"><select {...fieldAttrs("time")} required onChange={e => change("time", e.target.value)}><option value="">Select time</option>{available.map(t => <option key={t} value={t}>{timeLabel(t)}</option>)}</select><ChevronDown/></div>{errorFor("time")}</label>
                <label htmlFor="booking-guests"><span><UsersRound/> Guests</span><div className="reservation-select"><select {...fieldAttrs("guests")} required onChange={e => change("guests", e.target.value)}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select><ChevronDown/></div>{errorFor("guests")}</label>
              </div>
              {!errors.date && closed && <p className="reservation-error" role="status">Our kitchen rests on Mondays. Choose another day.</p>}
              {!closed && available.length === 0 && <p className="reservation-error" role="status">Today’s service has ended. Please choose another date.</p>}
            </fieldset>
            <fieldset className="reservation-contacts" disabled={pending}>
              <legend>Your details</legend>
              <label htmlFor="booking-name">Full name<input {...fieldAttrs("name")} autoComplete="name" placeholder="Name for the table" maxLength={100} required onChange={e => change("name", e.target.value)}/>{errorFor("name")}</label>
              <div className="reservation-pair">
                <label htmlFor="booking-email">Email address<input {...fieldAttrs("email")} type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required onChange={e => change("email", e.target.value)} />{errorFor("email")}</label>
                <label htmlFor="booking-phone">Phone number<input {...fieldAttrs("phone")} type="tel" autoComplete="tel" placeholder="+63 9…" maxLength={40} required onChange={e => change("phone", e.target.value)}/>{errorFor("phone")}</label>
              </div>
              <label htmlFor="booking-requests"><span>Special requests <small>(optional)</small></span><textarea {...fieldAttrs("requests")} rows={2} maxLength={600} placeholder="Allergies, accessibility, or a special occasion…" onChange={e => change("requests", e.target.value)}/>{errorFor("requests")}</label>
            </fieldset>
            {message && <p className="reservation-error" role="alert">{message}</p>}
            <button type="submit" disabled={pending} className="reservation-submit"><span>{pending ? "Sending request…" : "Request a table"}</span><ArrowRight aria-hidden="true" size={19}/></button>
          </form>
        </>
      )}
    </section>
  );
}
