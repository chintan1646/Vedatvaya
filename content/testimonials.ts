/**
 * Testimonials — intentionally empty.
 * Only add real, client-approved quotes. The Testimonials section stays
 * hidden until this list has entries AND site.features.showTestimonials is true.
 */

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company?: string;
  avatar?: string;
}

export const testimonials: Testimonial[] = [];
