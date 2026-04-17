"use client";

import { useEffect, useState } from "react";

export default function Testimonials() {
  const testimonials = [
    {
      name: "Sarah M.",
      role: "Marketing Executive",
      content:
        "OptOutOne removed my information from over 200 data broker sites. The screenshot proof gave me peace of mind that it actually worked.",
      rating: 5,
    },
    {
      name: "Michael R.",
      role: "Content Creator",
      content:
        "As a creator, I needed DMCA protection. OptOutOne handled multiple takedowns for stolen content. The Executive tier support is incredible.",
      rating: 5,
    },
    {
      name: "Jennifer L.",
      role: "Head of Household",
      content:
        "Protecting my family's privacy was a priority. The unified dashboard makes it easy to manage everyone's protection in one place.",
      rating: 5,
    },
    {
      name: "David K.",
      role: "Tech Executive",
      content:
        "The automated scanning saved me hours of manual work. Weekly scans ensure my information stays removed from data brokers.",
      rating: 5,
    },
    {
      name: "Emma T.",
      role: "Privacy Advocate",
      content:
        "Finally, a service that provides actual proof of removal. The before and after screenshots are a game-changer for transparency.",
      rating: 5,
    },
    {
      name: "Robert P.",
      role: "Business Owner",
      content:
        "Executive tier is worth every penny. The dedicated case manager helped me with complex DMCA issues quickly.",
      rating: 5,
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % Math.ceil(testimonials.length / 3));
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.ceil(testimonials.length / 3)) % Math.ceil(testimonials.length / 3));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.ceil(testimonials.length / 3));
  };

  return (
    <section className="bg-oo-canvas py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-4 font-heading text-4xl font-bold text-zinc-900">Testimonials</h2>
          <div className="mx-auto mb-6 h-1 w-24 rounded-full bg-oo-accent" />
          <p className="mx-auto max-w-2xl text-xl text-zinc-600">
            Trusted by individuals and families who value their privacy
          </p>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-3xl">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {Array.from({ length: Math.ceil(testimonials.length / 3) }).map((_, pageIndex) => (
                <div key={pageIndex} className="min-w-full">
                  <div className="grid gap-6 px-2 md:grid-cols-3">
                    {testimonials.slice(pageIndex * 3, pageIndex * 3 + 3).map((testimonial, index) => (
                      <div
                        key={pageIndex * 3 + index}
                        className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm"
                      >
                        <div className="mb-4 flex items-center">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <svg key={i} className="h-5 w-5 text-zinc-900" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <p className="mb-6 text-sm italic leading-relaxed text-zinc-700">
                          &ldquo;{testimonial.content}&rdquo;
                        </p>
                        <div className="flex items-center">
                          <div className="mr-3 flex h-12 w-12 items-center justify-center rounded-full border border-zinc-200 bg-white">
                            <span className="font-bold text-zinc-900">{testimonial.name.charAt(0)}</span>
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-900">{testimonial.name}</div>
                            <div className="text-xs text-zinc-500">{testimonial.role}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-md transition hover:scale-105"
            aria-label="Previous testimonials"
          >
            <svg className="h-5 w-5 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={goToNext}
            className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-md transition hover:scale-105"
            aria-label="Next testimonials"
          >
            <svg className="h-5 w-5 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: Math.ceil(testimonials.length / 3) }).map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goToSlide(index)}
                className={`h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "w-8 bg-oo-accent"
                    : "w-3 border border-zinc-600 bg-zinc-800 hover:bg-zinc-700"
                }`}
                aria-label={`Go to page ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
